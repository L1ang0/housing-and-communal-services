import { createBrowserRouter } from 'react-router-dom';
import { BaseLayout } from './layouts/base-layout';

import { NotFoundPage } from '../pages/not-found/page';

import { AboutPage } from '../pages/static/about';
import { ContactsPage } from '../pages/static/contacts';
import { PrivacyPage } from '../pages/static/privacy';
import { MyProfilePage } from '../pages/users/MyProfilePage';
import { MyProfileEditPage } from '../pages/users/MyProfileEditPage';

import { HomePage } from '../pages/home/HomePage';
import { UsersPage } from '../pages/users/UsersPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ProfilePage } from '../pages/users/ProfilePage';
import { UserEditPage } from '../pages/users/UserEditPage';
import { TermsOfUsePage } from '../pages/static/terms';
import { ServicesPage } from '../pages/static/ServicesPage';
import { BlogPage } from '../pages/static/BlogPage';
import { FAQPage } from '../pages/static/FAQPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { MyUnitsPage } from '../pages/units/MyUnitsPage';
import { AdminUnitRequestsPage } from '../pages/admin/AdminUnitRequestsPage';
import { AllUnitsPage } from '../pages/admin/AllUnitsPage';
import { RequestsPage } from '../pages/requests/RequestsPage';
import { BillingAdminPage } from '../pages/admin/BillingAdminPage';
import { MyInvoicesPage } from '../pages/invoices/MyInvoicesPage';
import { MetersPage } from '../pages/meters/MetersPage';
import { AdminMetersPage } from '../pages/admin/AdminMetersPage';
import { AllInvoicesPage } from '../pages/admin/AllInvoicesPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <BaseLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },

      {
        path: 'users',
        element: <UsersPage />,
      },
      {
        path: 'profile',
        element: <MyProfilePage />,
      },
      {
        path: 'profile/:id',
        element: <ProfilePage />,
      },
      {
        path: 'profile/edit',
        element: <MyProfileEditPage />,
      },
      {
        path: 'profile/:id',
        element: <ProfilePage />,
      },
      {
        path: 'profile/:id/edit',
        element: <UserEditPage />,
      },
      {
        path: 'auth',
        children: [
          {
            path: 'login',
            element: <LoginPage/>,
          },
          {
            path: 'register',
            element: <RegisterPage/>,
          },
        ]
      },
      {
        path: 'about',
        element: <AboutPage/>
      },
      {
        path: 'contacts',
        element: <ContactsPage/>
      }, 
      {
        path: 'privacy',
        element: <PrivacyPage/>  
      },
      {
        path: 'terms',
        element: <TermsOfUsePage/>
      },
      {
        path: 'services',
        element: <ServicesPage/>
      },
      {
        path: 'Blog',
        element: <BlogPage/>
      },
      {
        path: 'faq',
        element: <FAQPage/>
      },
      {
        path: 'auth/reset-password',
        element: <ResetPasswordPage />
      },
      { 
        path: 'my-units', 
        element: <MyUnitsPage /> 
      }, 
      { 
        path: 'admin/unit-requests', 
        element: <AdminUnitRequestsPage /> 
      },
      { 
        path: 'admin/all-units', 
        element: <AllUnitsPage /> 
      },
      { 
        path: 'requests', 
        element: <RequestsPage /> 
      },
      {
        path: 'admin/billing',
        element: <BillingAdminPage/>
      },
      {
        path: 'my-invoices',
        element: <MyInvoicesPage/>
      },
      {
        path: 'meters',
        element: <MetersPage />
      },
      {
        path: 'admin/meters',
        element: <AdminMetersPage />
      },
      {
        path: 'admin/invoices',
        element: <AllInvoicesPage />
      }

    ],
  },
]);