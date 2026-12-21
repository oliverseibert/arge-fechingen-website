import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { News, NewsService } from '../../../data/news.service';
import { SupabaseService } from '../../../core/supabase.service';
import { MarkdownEditor } from '../../../shared/markdown-editor';
import { fromDateTimeLocal, slugWithDate, slugify, toDateTimeLocal } from '../../../shared/format';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** Postgres: unique_violation */
const UNIQUE_VIOLATION = '23505';
/** Wie oft bei vergebenem Slug ein Ausweich-Slug probiert wird */
const MAX_SLUG_ATTEMPTS = 10;

@Component({
  selector: 'app-news-edit',
  imports: [ReactiveFormsModule, RouterLink, MarkdownEditor],
  templateUrl: './news-edit.html',
  styleUrl: './news-edit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsEdit {
  private readonly newsService = inject(NewsService);
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  /** Aus der Route; leer = neuer Beitrag */
  readonly id = input<string>();

  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)]],
    teaser: [''],
    content: [''],
    image_alt: [''],
    status: ['draft' as News['status']],
    published_at: [''],
  });

  protected readonly existing = signal<News | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  // Bild: neue Datei, Entfernen-Flag, Vorschau-URL
  protected readonly imageFile = signal<File | null>(null);
  protected readonly removeImage = signal(false);
  protected readonly imagePreview = signal<string | null>(null);
  protected readonly currentImageUrl = computed(() =>
    this.removeImage() ? null : this.supabase.publicImageUrl(this.existing()?.image_path),
  );

  /** Slug folgt dem Titel, bis jemand ihn von Hand setzt (nur bei neuen Beiträgen). */
  protected readonly slugAuto = signal(true);
  /** Slug-Eingabefeld aufgeklappt */
  protected readonly slugOpen = signal(false);
  /** Titelfeld wurde einmal verlassen; erst dann erscheint die Adresse */
  protected readonly titleLeft = signal(false);
  private readonly slugValue = toSignal(this.form.controls.slug.valueChanges, {
    initialValue: '',
  });
  private readonly slugStatus = toSignal(this.form.controls.slug.statusChanges, {
    initialValue: 'INVALID',
  });
  /** Domain ohne Protokoll, z. B. „arge-fechingen.de“ */
  protected readonly siteHost = environment.siteUrl.replace(/^https?:\/\//, '');

  /** Eingabefeld zeigen: auf Wunsch oder wenn die Adresse nach dem Speichern-Versuch ungültig ist */
  protected readonly slugEditing = computed(
    () =>
      this.slugOpen() ||
      (this.submitted() &&
        this.slugStatus() === 'INVALID' &&
        !!this.form.controls.title.value.trim()),
  );
  /** Vorschau „Erreichbar unter …“: bei bestehenden Beiträgen immer, sonst nach dem Titel */
  protected readonly slugVisible = computed(
    () => !!this.slugValue() && (!!this.existing() || this.titleLeft()),
  );
  private readonly submitted = signal(false);

  constructor() {
    this.form.controls.title.valueChanges.subscribe((title) => {
      if (this.slugAuto() && !this.existing()) this.form.controls.slug.setValue(slugify(title));
    });
    inject(DestroyRef).onDestroy(() => this.revokePreview());
    afterNextRender(() => this.load());
  }

  protected onSlugInput(): void {
    this.slugAuto.set(false);
  }

  /** Leer gelassener Slug: wieder automatisch aus dem Titel erzeugen. */
  protected onSlugBlur(): void {
    const slug = this.form.controls.slug;
    if (slug.value.trim() || this.existing()) return;
    this.slugAuto.set(true);
    slug.setValue(slugify(this.form.controls.title.value));
  }

  protected closeSlug(): void {
    const slug = this.form.controls.slug;
    slug.markAsTouched();
    this.onSlugBlur();
    if (slug.valid) this.slugOpen.set(false);
  }

  protected onFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.error.set('');
    if (file && !file.type.startsWith('image/')) {
      this.error.set('Bitte eine Bilddatei auswählen.');
      return;
    }
    if (file && file.size > MAX_IMAGE_BYTES) {
      this.error.set('Das Bild ist zu groß (maximal 5 MB).');
      return;
    }
    this.revokePreview();
    this.imageFile.set(file);
    this.imagePreview.set(file ? URL.createObjectURL(file) : null);
    if (file) this.removeImage.set(false);
  }

  protected clearImage(input: HTMLInputElement): void {
    input.value = '';
    this.revokePreview();
    this.imageFile.set(null);
    this.imagePreview.set(null);
    this.removeImage.set(true);
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    this.submitted.set(true);
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');

    const existing = this.existing();
    let uploadedPath: string | null = null;
    try {
      const value = this.form.getRawValue();
      let imagePath = existing?.image_path ?? null;
      if (this.imageFile()) {
        uploadedPath = await this.newsService.uploadImage(this.imageFile()!);
        imagePath = uploadedPath;
      } else if (this.removeImage()) {
        imagePath = null;
      }

      const data = {
        title: value.title.trim(),
        slug: value.slug,
        teaser: value.teaser.trim() || null,
        content: value.content,
        image_path: imagePath,
        image_alt: imagePath ? value.image_alt.trim() || null : null,
        status: value.status,
        published_at: fromDateTimeLocal(value.published_at),
      };
      const saved = existing
        ? await this.newsService.update(existing.id, data)
        : await this.createWithFreeSlug(data);

      // Altes Bild erst nach erfolgreichem Speichern entfernen
      if (existing?.image_path && existing.image_path !== saved.image_path) {
        await this.newsService.removeImage(existing.image_path);
      }
      await this.router.navigateByUrl('/admin/news');
    } catch (e) {
      if (uploadedPath) await this.newsService.removeImage(uploadedPath);
      const code = (e as { code?: string }).code;
      this.error.set(
        code === UNIQUE_VIOLATION
          ? 'Diese Adresse ist bereits vergeben. Bitte eine andere wählen.'
          : 'Der Beitrag konnte nicht gespeichert werden.',
      );
      if (code === UNIQUE_VIOLATION) this.slugOpen.set(true);
    } finally {
      this.saving.set(false);
    }
  }

  /**
   * Neuen Beitrag anlegen. Ist ein automatisch erzeugter Slug schon vergeben,
   * wird das Datum angehängt (Veröffentlichung, sonst heute), danach -2, -3 …
   * Von Hand gesetzte Slugs werden nie stillschweigend geändert.
   */
  private async createWithFreeSlug(data: Parameters<NewsService['create']>[0]): Promise<News> {
    const base = data.slug;
    const dated = slugWithDate(base, data.published_at ? new Date(data.published_at) : new Date());
    const candidates = this.slugAuto()
      ? [
          base,
          dated,
          ...Array.from({ length: MAX_SLUG_ATTEMPTS - 2 }, (_, i) => `${dated}-${i + 2}`),
        ]
      : [base];

    for (const [i, slug] of candidates.entries()) {
      try {
        const saved = await this.newsService.create({ ...data, slug });
        this.form.controls.slug.setValue(saved.slug);
        return saved;
      } catch (e) {
        const isLast = i === candidates.length - 1;
        if ((e as { code?: string }).code !== UNIQUE_VIOLATION || isLast) throw e;
      }
    }
    throw new Error('unreachable');
  }

  private async load(): Promise<void> {
    const id = this.id();
    if (!id) return;
    this.loading.set(true);
    try {
      const news = await this.newsService.getById(id);
      if (!news) {
        this.error.set('Beitrag nicht gefunden.');
        return;
      }
      this.existing.set(news);
      this.form.setValue({
        title: news.title,
        slug: news.slug,
        teaser: news.teaser ?? '',
        content: news.content,
        image_alt: news.image_alt ?? '',
        status: news.status,
        published_at: toDateTimeLocal(news.published_at),
      });
    } catch {
      this.error.set('Beitrag konnte nicht geladen werden.');
    } finally {
      this.loading.set(false);
    }
  }

  private revokePreview(): void {
    const url = this.imagePreview();
    if (url) URL.revokeObjectURL(url);
  }
}
