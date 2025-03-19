import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Update } from '@ngrx/entity';

import { Participants } from 'app/core/';

export const ParticipantsActions = createActionGroup({
  source: 'Participants/API',
  events: {
    'Load Participantss': props<{ participantss: Participants[] }>(),
    'Add Participants': props<{ participants: Participants }>(),
    'Upsert Participants': props<{ participants: Participants }>(),
    'Add Participantss': props<{ participantss: Participants[] }>(),
    'Upsert Participantss': props<{ participantss: Participants[] }>(),
    'Update Participants': props<{ participants: Update<Participants> }>(),
    'Update Participantss': props<{ participantss: Update<Participants>[] }>(),
    'Delete Participants': props<{ id: string }>(),
    'Delete Participantss': props<{ ids: string[] }>(),
    'Clear Participantss': emptyProps(),
  }
});
