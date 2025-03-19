import { createFeature, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Participants } from './participants.model';
import { ParticipantsActions } from './participants.actions';

export const participantsesFeatureKey = 'participantses';

export interface State extends EntityState<Participants> {
  // additional entities state properties
}

export const adapter: EntityAdapter<Participants> = createEntityAdapter<Participants>();

export const initialState: State = adapter.getInitialState({
  // additional entity state properties
});

export const reducer = createReducer(
  initialState,
  on(ParticipantsActions.addParticipants,
    (state, action) => adapter.addOne(action.participants, state)
  ),
  on(ParticipantsActions.upsertParticipants,
    (state, action) => adapter.upsertOne(action.participants, state)
  ),
  on(ParticipantsActions.addParticipantss,
    (state, action) => adapter.addMany(action.participantss, state)
  ),
  on(ParticipantsActions.upsertParticipantss,
    (state, action) => adapter.upsertMany(action.participantss, state)
  ),
  on(ParticipantsActions.updateParticipants,
    (state, action) => adapter.updateOne(action.participants, state)
  ),
  on(ParticipantsActions.updateParticipantss,
    (state, action) => adapter.updateMany(action.participantss, state)
  ),
  on(ParticipantsActions.deleteParticipants,
    (state, action) => adapter.removeOne(action.id, state)
  ),
  on(ParticipantsActions.deleteParticipantss,
    (state, action) => adapter.removeMany(action.ids, state)
  ),
  on(ParticipantsActions.loadParticipantss,
    (state, action) => adapter.setAll(action.participantss, state)
  ),
  on(ParticipantsActions.clearParticipantss,
    state => adapter.removeAll(state)
  ),
);

export const participantsesFeature = createFeature({
  name: participantsesFeatureKey,
  reducer,
  extraSelectors: ({ selectParticipantsesState }) => ({
    ...adapter.getSelectors(selectParticipantsesState)
  }),
});

export const {
  selectIds,
  selectEntities,
  selectAll,
  selectTotal,
} = participantsesFeature;
