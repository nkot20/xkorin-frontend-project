import { createAction, props } from '@ngrx/store';
import { Category } from 'app/core/category/category.types';

// Action to load categories
export const loadCategories = createAction(
    '[Category] Load Categories',
    props<{ isoCode: string }>()
);

// Action when categories is load succesfuly
export const loadCategoriesSuccess = createAction(
    '[Category] Load Categories Success',
    props<{ categories: Category[] }>()
);

// Action when we have some error
export const loadCategoriesFailure = createAction(
    '[Category] Load Categories Failure',
    props<{ error: any }>()
);

// Action to select category
export const setSelectedCategory = createAction(
    '[Category] Set Selected Category',
    props<{ category: Category }>()
);
