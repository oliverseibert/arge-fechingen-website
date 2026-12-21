import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MarkdownEditor } from './markdown-editor';

@Component({
  imports: [ReactiveFormsModule, MarkdownEditor],
  template: `<app-markdown-editor labelledBy="l" [formControl]="control" />`,
})
class Host {
  readonly control = new FormControl('Hallo **Welt**', { nonNullable: true });
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const content = () => el.querySelector('.ProseMirror')!;
  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) => b.textContent!.includes(label))!;
  return { fixture, content, button, control: fixture.componentInstance.control };
}

describe('MarkdownEditor', () => {
  it('zeigt Markdown formatiert an', async () => {
    const { content } = await setup();
    expect(content().querySelector('strong')?.textContent).toBe('Welt');
    expect(content().getAttribute('aria-labelledby')).toBe('l');
  });

  it('liefert nach einer Formatierung Markdown ans Formular', async () => {
    const { button, control } = await setup();
    button('• Liste').click();
    expect(control.value).toBe('- Hallo **Welt**');
  });

  it('übernimmt neue Werte aus dem Formular', async () => {
    const { fixture, content, control } = await setup();
    control.setValue('## Titel');
    await fixture.whenStable();
    expect(content().querySelector('h2')?.textContent).toBe('Titel');
  });
});
