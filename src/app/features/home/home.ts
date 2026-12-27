import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Loaded } from '../../core/preload';
import { EventItem } from '../../data/events.service';
import { SeoService } from '../../core/seo.service';
import { CrestMark } from '../../shared/crest-mark';
import { Icon, IconName } from '../../shared/icon';
import { UpcomingEvents } from '../../shared/upcoming-events';

interface QuickLink {
  path: string;
  title: string;
  text: string;
  icon: IconName;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CrestMark, Icon, UpcomingEvents],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  /** Nächste Termine; vor dem Seitenwechsel geladen, siehe app.routes.ts */
  readonly events = input.required<Loaded<EventItem[]>>();

  protected readonly links: QuickLink[] = [
    {
      path: '/neues',
      title: 'Neues',
      text: 'Aktuelle Neuigkeiten aus der ARGE.',
      icon: 'newspaper',
    },
    {
      path: '/die-arge',
      title: 'Die ARGE',
      text: 'Wer wir sind und was wir tun.',
      icon: 'handshake',
    },
    {
      path: '/vereine',
      title: 'Vereine',
      text: 'Die 16 Mitgliedsvereine der ARGE.',
      icon: 'flag',
    },
    {
      path: '/vorstand',
      title: 'Der Vorstand',
      text: 'Die Menschen hinter der ARGE.',
      icon: 'users',
    },
    {
      path: '/jubilaeum-2027',
      title: 'Jubiläum 2027',
      text: '1250 Jahre Fechingen – alle Termine im Überblick.',
      icon: 'sparkles',
    },
    {
      path: '/ev-kirche',
      title: 'Ev. Kirche',
      text: 'Das älteste Gebäude in Fechingen – und Teil unseres Logos.',
      icon: 'church',
    },
  ];

  constructor() {
    inject(SeoService).set({
      path: '/',
      description:
        'Die ARGE – Arbeitsgemeinschaft Fechinger Ortsvereine e. V.: Neuigkeiten, Termine und Informationen rund um Fechingen.',
    });
  }
}
