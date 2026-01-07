/* eslint-disable */
import { FuseNavigationItem } from '@fuse/components/navigation';
import { UserRoles } from '../../../core/role/role.types';

export const defaultNavigation: FuseNavigationItem[] = [
  /***************** SME: COMPANY_ADMIN, role : 3 **************/

  // SME's Dashboard
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'basic',
    icon: 'heroicons_outline:clipboard-document-check',
    link: '/dashboard',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_ADMIN,
  },

  // SME's program list
  {
    id: 'program',
    title: 'Programs',
    type: 'basic',
    icon: 'heroicons_outline:document',
    link: '/program',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_ADMIN,
  },

  // SME's project
  {
    id: 'project',
    title: 'My projects',
    type: 'basic',
    icon: 'heroicons_outline:briefcase',
    link: '/project',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_ADMIN,
    featureFlag: 'PROJECT_LIST',
  },

  /***************** SME: COMPANY_EMPLOYEE, role : 4 **************/

  // SME's Dashboard
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'basic',
    icon: 'heroicons_outline:clipboard-document-check',
    link: '/dashboard',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_EMPLOYEE,
  },

  // SME's program list
  {
    id: 'program',
    title: 'Programs',
    type: 'basic',
    icon: 'heroicons_outline:document',
    link: '/program',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_EMPLOYEE,
  },

  // SME's project
  {
    id: 'project',
    title: 'My projects',
    type: 'basic',
    icon: 'heroicons_outline:briefcase',
    link: '/project',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.COMPANY_EMPLOYEE,
    featureFlag: 'PROJECT_LIST',
  },

  /*****************  INSTITUTION:ADMIN, role : 5 **************/

  //  Institution's Dasboard
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'basic',
    icon: 'heroicons_outline:clipboard-document-check',
    link: '/dashboards/institution',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.INSTITUTION_ADMIN,
  },

  // Institution's program list
  {
    id: 'program institution',
    title: 'Programs',
    type: 'basic',
    icon: 'heroicons_outline:document',
    link: '/programs',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },

    role: UserRoles.INSTITUTION_ADMIN,
  },

  /*****************  INSTITUTION:STAKEHOLDER, role : 9 **************/

  //  Institution's Dasboard
  {
    id: 'dashboard',
    title: 'Dashboard',
    type: 'basic',
    icon: 'heroicons_outline:clipboard-document-check',
    link: '/dashboards/institution',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.STACKEHOLDER,
  },

  // Institution's program list
  {
    id: 'program institution',
    title: 'Programs',
    type: 'basic',
    icon: 'heroicons_outline:document',
    link: '/programs',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },

    role: UserRoles.STACKEHOLDER,
  },

  /*****************  JURY:, role : 8 **************/

  //  Jury home
  {
    id: 'home',
    title: 'Home',
    type: 'basic',
    icon: 'heroicons_outline:clipboard-document-check',
    link: '/jury/home',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.JURY,
  },
  //  Jury criteria
  {
    id: 'criteria',
    title: 'Evaluation criteria',
    type: 'basic',
    icon: 'heroicons_outline:scale',
    link: '/jury/criteria',
    classes: {
      wrapper: 'text-white hover:bg-white/10 nav-item-active:bg-white ',
    },
    role: UserRoles.JURY,
  },
];

/*
 */
export const futuristicNavigation: FuseNavigationItem[] = [];
export const compactNavigation: FuseNavigationItem[] = [];
export const horizontalNavigation: FuseNavigationItem[] = [];
