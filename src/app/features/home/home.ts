import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { CrestMark } from '../../shared/crest-mark';
import { Icon, IconName } from '../../shared/icon';
import { FeaturedPoster } from '../../shared/featured-poster';
import { UpcomingEvents } from '../../shared/upcoming-events';

interface QuickLink {
  path: string;
  title: string;
  text: string;
  icon: IconName;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CrestMark, Icon, UpcomingEvents, FeaturedPoster],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly links: QuickLink[] = [
    {
      path: '/neues',
      title: 'Neues',
      text: 'Aktuelle Neuigkeiten aus der ARGE.',
      icon: 'newspaper',
    },
    {
      path: '/jubilaeum-2027',
      title: 'Jubiläum 2027',
      text: '1250 Jahre Fechingen – alle Termine im Überblick.',
      icon: 'sparkles',
    },
    {
      path: '/fechingen',
      title: 'Fechingen',
      text: 'Die Geschichte des Dorfes und seiner berühmtesten Tochter, der Gänsegretel.',
      icon: 'map-pin',
    },
    {
      path: '/vereine',
      title: 'Vereine',
      text: 'Die 16 Mitgliedsvereine der ARGE.',
      icon: 'users',
    },
    {
      path: '/die-arge',
      title: 'Die ARGE',
      text: 'Wer wir sind und was wir tun.',
      icon: 'landmark',
    },
    {
      path: '/vorstand',
      title: 'Der Vorstand',
      text: 'Die Menschen hinter der ARGE.',
      icon: 'users',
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
