import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, type ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { FormField as SignalFormField, form, maxLength, submit } from '@angular/forms/signals';
import type { StaffRegistrationDto } from '@mxpro/shared';
import { toApiProblem } from '../../../../core/http/api-problem';
import { Button } from '../../../../shared/ui/button/button';
import { Control, FormField } from '../../../../shared/ui/form-field/form-field';
import { StaffRegistrationsApi } from '../staff-registrations-api';

/**
 * Corrige o nome da equipe do piloto (o que aparece no telão e no ao vivo). Vazio = sem equipe.
 * Componente próprio, como os outros diálogos da lista: a página só abre e recebe a linha atualizada.
 */
@Component({
  selector: 'app-team-dialog',
  imports: [SignalFormField, FormField, Control, Button],
  template: `
    <dialog
      #dialog
      aria-labelledby="team-dialog-title"
      class="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-0 text-ink backdrop:bg-black/50"
      (close)="row.set(null)"
    >
      <form novalidate class="grid gap-4 p-5" (submit)="onSubmit($event)">
        <h2 id="team-dialog-title" class="text-lg font-bold">Equipe de {{ row()?.pilot?.name }}</h2>
        <p class="-mt-2 text-sm text-ink-2">Nº {{ row()?.raceNumber }} • {{ row()?.category?.name }}</p>
        <ui-form-field label="Equipe" hint="Aparece no telão. Deixe vazio se o piloto não tem equipe." [error]="fieldError()">
          <input uiControl type="text" [formField]="teamForm.team" />
        </ui-form-field>
        @if (error(); as message) {
          <p role="alert" class="text-sm font-bold text-danger-text">{{ message }}</p>
        }
        <div class="flex flex-wrap justify-end gap-2">
          <button uiButton type="button" variant="secondary" (click)="close()">Cancelar</button>
          <button uiButton type="submit" [disabled]="teamForm().submitting()">Salvar equipe</button>
        </div>
      </form>
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamDialog {
  private readonly api = inject(StaffRegistrationsApi);

  readonly eventId = input.required<string>();
  /** Emite a inscrição já atualizada; o pai troca a linha e mostra o aviso. */
  readonly saved = output<StaffRegistrationDto>();
  /** 409 (ex.: a inscrição venceu): o pai recarrega para mostrar a situação real. */
  readonly conflicted = output<void>();
  /** Muda a cada abertura: a resposta de uma abertura antiga não fecha nem suja a atual. */
  private openCount = 0;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly row = signal<StaffRegistrationDto | null>(null);
  protected readonly model = signal({ team: '' });
  protected readonly teamForm = form(this.model, (p) => {
    maxLength(p.team, 60, { message: 'Use no máximo 60 caracteres.' });
  });
  protected readonly error = signal<string | null>(null);

  protected fieldError(): string | null {
    const state = this.teamForm.team();
    return state.touched() ? (state.errors()[0]?.message ?? null) : null;
  }

  open(row: StaffRegistrationDto): void {
    this.openCount += 1;
    this.row.set(row);
    this.model.set({ team: row.team ?? '' });
    this.teamForm().reset();
    this.error.set(null);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const row = this.row();
    if (!row) return;
    void submit(this.teamForm, async () => {
      const opening = this.openCount;
      this.error.set(null);
      try {
        const updated = await this.api.changeTeam(this.eventId(), row.id, { team: this.model().team.trim() });
        if (opening === this.openCount) this.close();
        this.saved.emit(updated);
      } catch (err) {
        if (err instanceof HttpErrorResponse && err.status === 409) this.conflicted.emit();
        if (opening !== this.openCount) return undefined;
        const problem = toApiProblem(err);
        this.error.set(problem.fields['team'] ?? problem.message);
      }
      return undefined;
    });
  }
}
