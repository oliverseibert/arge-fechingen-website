import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Editor } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';
import { normalizeUrl } from './format';

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iP(hone|ad)/.test(navigator.platform);
const MOD = IS_MAC ? '⌘' : 'Strg';

interface ToolbarState {
  bold: boolean;
  italic: boolean;
  heading: boolean;
  bulletList: boolean;
  orderedList: boolean;
  link: boolean;
}

const EMPTY_STATE: ToolbarState = {
  bold: false,
  italic: false,
  heading: false,
  bulletList: false,
  orderedList: false,
  link: false,
};

/**
 * Texteditor wie in einer Textverarbeitung (Tiptap). Nach außen liefert er Markdown,
 * sodass Datenbank und Website davon nichts merken.
 */
@Component({
  selector: 'app-markdown-editor',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MarkdownEditor), multi: true },
  ],
  template: `
    <div class="md-editor" [class.md-editor-disabled]="disabled()">
      <div class="md-toolbar" role="toolbar" aria-label="Formatierung">
        <button
          type="button"
          [title]="'Fett (' + mod + '+B)'"
          [attr.aria-pressed]="state().bold"
          [disabled]="disabled()"
          (click)="run('bold')"
        >
          <strong>Fett</strong>
        </button>
        <button
          type="button"
          [title]="'Kursiv (' + mod + '+I)'"
          [attr.aria-pressed]="state().italic"
          [disabled]="disabled()"
          (click)="run('italic')"
        >
          <em>Kursiv</em>
        </button>
        <span class="md-sep" aria-hidden="true"></span>
        <button
          type="button"
          title="Zwischenüberschrift"
          [attr.aria-pressed]="state().heading"
          [disabled]="disabled()"
          (click)="run('heading')"
        >
          Überschrift
        </button>
        <button
          type="button"
          title="Aufzählung"
          [attr.aria-pressed]="state().bulletList"
          [disabled]="disabled()"
          (click)="run('bulletList')"
        >
          • Liste
        </button>
        <button
          type="button"
          title="Nummerierte Liste"
          [attr.aria-pressed]="state().orderedList"
          [disabled]="disabled()"
          (click)="run('orderedList')"
        >
          1. Liste
        </button>
        <button
          type="button"
          [title]="(state().link ? 'Link bearbeiten' : 'Link einfügen') + ' (' + mod + '+K)'"
          [attr.aria-pressed]="state().link"
          [disabled]="disabled()"
          (click)="editLink()"
        >
          Link
        </button>
      </div>
      <div #host class="md-content"></div>
    </div>
  `,
  // Den Inhalt erzeugt Tiptap, nicht Angular; daher globale, über .md-editor eingegrenzte Styles
  encapsulation: ViewEncapsulation.None,
  styles: `
    .md-editor {
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      background: var(--color-card);
      overflow: hidden;
      &:focus-within {
        outline: 2px solid var(--color-primary);
        outline-offset: 1px;
      }
    }
    .md-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.25rem;
      padding: 0.35rem;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      button {
        padding: 0.3rem 0.65rem;
        border: 1px solid transparent;
        border-radius: 0.4rem;
        background: none;
        color: var(--color-text);
        font: inherit;
        font-size: 0.9rem;
        cursor: pointer;
        &:hover:not(:disabled) {
          background: var(--color-card);
          border-color: var(--color-border);
        }
        &[aria-pressed='true'] {
          background: var(--color-accent);
          border-color: var(--color-border);
          color: var(--color-primary-ink);
        }
        &:disabled {
          opacity: 0.45;
          cursor: default;
        }
      }
    }
    .md-sep {
      width: 1px;
      align-self: stretch;
      margin-inline: 0.2rem;
      background: var(--color-border);
    }
    .md-content .ProseMirror {
      min-height: 16rem;
      max-height: 70vh;
      overflow-y: auto;
      padding: var(--space-3);
      &:focus {
        outline: none;
      }
      > :first-child {
        margin-top: 0;
      }
      a {
        cursor: text;
      }
      p.is-editor-empty:first-child::before {
        content: attr(data-placeholder);
        float: left;
        height: 0;
        color: var(--color-text-muted);
        pointer-events: none;
      }
    }
    .md-editor-disabled .ProseMirror {
      opacity: 0.6;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownEditor implements ControlValueAccessor {
  /** id des Elements, das das Textfeld beschriftet (z. B. ein <label>) */
  readonly labelledBy = input<string>();
  readonly describedBy = input<string>();
  readonly placeholder = input('Text schreiben …');

  protected readonly mod = MOD;
  protected readonly state = signal<ToolbarState>(EMPTY_STATE);
  protected readonly disabled = signal(false);

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private editor: Editor | null = null;
  /** Wert, der vor dem Erzeugen des Editors gesetzt wurde */
  private pending = '';
  /** Zuletzt gemeldeter Wert, damit setValue mit gleichem Inhalt den Cursor nicht verliert */
  private lastValue = '';

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    afterNextRender(() => this.createEditor());
    inject(DestroyRef).onDestroy(() => this.editor?.destroy());
  }

  writeValue(value: string | null): void {
    const markdown = value ?? '';
    if (!this.editor) {
      this.pending = markdown;
      return;
    }
    if (markdown === this.lastValue) return;
    this.lastValue = markdown;
    this.editor.commands.setContent(markdown, { contentType: 'markdown', emitUpdate: false });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
    this.editor?.setEditable(!disabled, false);
  }

  protected run(action: Exclude<keyof ToolbarState, 'link'>): void {
    const chain = this.editor?.chain().focus();
    if (!chain) return;
    switch (action) {
      case 'bold':
        chain.toggleBold().run();
        break;
      case 'italic':
        chain.toggleItalic().run();
        break;
      case 'heading':
        chain.toggleHeading({ level: 2 }).run();
        break;
      case 'bulletList':
        chain.toggleBulletList().run();
        break;
      case 'orderedList':
        chain.toggleOrderedList().run();
        break;
    }
  }

  /** Link setzen, ändern oder (bei leerer Eingabe) entfernen. */
  protected editLink(): void {
    const editor = this.editor;
    if (!editor) return;
    const current = (editor.getAttributes('link')['href'] as string | undefined) ?? '';
    const answer = prompt(
      current
        ? 'Adresse des Links (leer lassen, um den Link zu entfernen):'
        : 'Adresse des Links (z. B. www.beispiel.de):',
      current,
    );
    if (answer === null) {
      editor.commands.focus();
      return;
    }
    const href = normalizeUrl(answer);
    const chain = editor.chain().focus().extendMarkRange('link');
    if (!href) {
      chain.unsetLink().run();
    } else if (editor.state.selection.empty && !current) {
      // Ohne markierten Text: Adresse selbst als Linktext einfügen
      chain
        .insertContent({
          type: 'text',
          text: answer.trim(),
          marks: [{ type: 'link', attrs: { href } }],
        })
        .run();
    } else {
      chain.setLink({ href }).run();
    }
  }

  /** Strg/⌘+K: Link einfügen oder bearbeiten */
  private handleKeyDown(event: KeyboardEvent): boolean {
    const mod = IS_MAC ? event.metaKey : event.ctrlKey;
    if (!mod || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return false;
    event.preventDefault();
    this.editLink();
    return true;
  }

  private createEditor(): void {
    const labelledBy = this.labelledBy();
    const describedBy = this.describedBy();
    this.editor = new Editor({
      element: this.host().nativeElement,
      editable: !this.disabled(),
      extensions: [
        StarterKit.configure({
          // Nur, was die Werkzeugleiste anbietet (plus Zeilenumbruch mit Umschalt+Enter)
          heading: { levels: [2, 3] },
          blockquote: false,
          code: false,
          codeBlock: false,
          horizontalRule: false,
          strike: false,
          underline: false,
          link: {
            openOnClick: false,
            autolink: true,
            defaultProtocol: 'https',
            HTMLAttributes: { rel: 'noopener', target: null },
          },
        }),
        Placeholder.configure({ placeholder: this.placeholder() }),
        Markdown,
      ],
      content: this.pending,
      contentType: 'markdown',
      editorProps: {
        handleKeyDown: (_view, event) => this.handleKeyDown(event),
        attributes: {
          class: 'prose',
          role: 'textbox',
          'aria-multiline': 'true',
          ...(labelledBy ? { 'aria-labelledby': labelledBy } : {}),
          ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        },
      },
      onUpdate: ({ editor }) => {
        // Leerzeilen am Ende weglassen, sonst gilt jeder Beitrag als geändert
        const markdown = editor.isEmpty ? '' : editor.getMarkdown().trimEnd();
        this.lastValue = markdown;
        this.onChange(markdown);
      },
      onTransaction: ({ editor }) => this.updateState(editor),
      onBlur: () => this.onTouched(),
    });
    this.lastValue = this.pending;
  }

  private updateState(editor: Editor): void {
    this.state.set({
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      heading: editor.isActive('heading'),
      bulletList: editor.isActive('bulletList'),
      orderedList: editor.isActive('orderedList'),
      link: editor.isActive('link'),
    });
  }
}
