import { createAction, props } from '@ngrx/store';
import { Category } from 'app/core/category/category.types';

// Action pour charger les catégories
export const loadCategories = createAction(
    '[Category] Load Categories',
    props<{ isoCode: string }>()
);

// Action lorsque les catégories sont chargées avec succès
export const loadCategoriesSuccess = createAction(
    '[Category] Load Categories Success',
    props<{ categories: Category[] }>()
);

// Action lorsque le chargement des catégories échoue
export const loadCategoriesFailure = createAction(
    '[Category] Load Categories Failure',
    props<{ error: any }>()
);
