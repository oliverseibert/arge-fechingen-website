import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../core/supabase.service';
import { SsrData } from '../core/ssr-data';
import { Tables } from '../core/database.types';

export type SiteSettings = Tables<'site_settings'>;

/** Website-Einstellungen (eine Zeile in `site_settings`), im Admin-Bereich änderbar. */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly supabase = inject(SupabaseService);
  private readonly ssrData = inject(SsrData);

  /** Newsletter-Anmeldung auf der Website anzeigen? Bei Fehlern lieber aus. */
  newsletterEnabled(): Promise<boolean> {
    return this.ssrData.load('settings:newsletter', async () => {
      const client = this.supabase.client;
      if (!client) return false;
      const { data, error } = await client
        .from('site_settings')
        .select('newsletter_enabled')
        .maybeSingle();
      return !error && (data?.newsletter_enabled ?? false);
    });
  }

  // --- Admin ---

  async get(): Promise<SiteSettings> {
    const { data, error } = await this.supabase.required.from('site_settings').select('*').single();
    if (error) throw error;
    return data;
  }

  async setNewsletterEnabled(enabled: boolean): Promise<SiteSettings> {
    const { data, error } = await this.supabase.required
      .from('site_settings')
      .update({ newsletter_enabled: enabled })
      .eq('id', true)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
