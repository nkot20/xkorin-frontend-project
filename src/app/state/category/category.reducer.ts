import { createReducer, on } from '@ngrx/store';
import {
    loadCategories,
    loadCategoriesSuccess,
    loadCategoriesFailure,
    setSelectedCategory,
} from './category.actions';
import { Category } from 'app/core/category/category.types';

// Définition de l'état initial
export interface CategoryState {
    // get categories
    categories: Category[];
    error: string | null;
    loading: boolean;

    // select category
    selectedCategory: Category | null;
}

export const initialState: CategoryState = {
    // get categories
    categories: [],
    error: null,
    loading: false,

    // select category
    selectedCategory: null,
};

export const categoryReducer = createReducer(
    initialState,
    // Create reducer of get categories
    on(loadCategories, (state) => ({
        ...state,
        loading: true,
        error: null,
    })),
    on(loadCategoriesSuccess, (state, { categories }) => ({
        ...state,
        loading: false,
        categories: categories,
        error: null,
    })),
    on(loadCategoriesFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error: error,
    })),

    // Create reducer of category selected
    on(setSelectedCategory, (state, { category }) => ({
        ...state,
        selectedCategory: category,
    }))
);
