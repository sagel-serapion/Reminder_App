import React from 'react';
import {
  render,
  waitFor,
  screen,
  fireEvent,
  cleanup,
} from '@testing-library/react';
 
import { Provider } from 'react-redux';
 
import Login from 'components/Login';
 
import { testStore } from 'utils/testingUtils';
import auth from 'actions/authActions';
import { AUTH_LOGIN_SUCCESS, AUTH_LOGIN_FAILED } from 'types';
 
const mockProps = {
  submitErrors: '',
};
 
const setUp = async (props = mockProps) => {
  const initialState = {};
  const store = testStore(initialState);
 
  let component;
  await waitFor(() => {
    component = render(
      <Provider store={store}>
        <Login submitErrors={props.submitErrors} />
      </Provider>
    );
  });
  return component;
};
 
describe('<Login />', () => {
  beforeEach(async () => {
    await setUp();
  });
 
  afterEach(() => {
    jest.clearAllMocks();
    cleanup();
  });
 
  // 1) 
  it('should render the component with inputs', () => {
    expect(
      screen.queryByTestId('legacy-login-dropdown')
    ).not.toBeInTheDocument();
 
    expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });
 
  // 2) 
  it('should have default values.', () => {
    expect(screen.getByPlaceholderText('Email Address')).toHaveValue('');
    expect(screen.getByPlaceholderText('Password')).toHaveValue('');
  });
 
  // 3) 
  it('should trigger state change and login', async () => {
    const authLogin = jest.spyOn(auth, 'login');
    authLogin.mockImplementation(() => ({
      type: AUTH_LOGIN_SUCCESS,
      payload: {},
    }));
 
    const testEmail = 'test@xumo.com';
    const testPass = 'test123';
 
    const emailInput = screen.getByPlaceholderText('Email Address');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    fireEvent.change(emailInput, { target: { value: testEmail } });
    fireEvent.change(passwordInput, { target: { value: testPass } });
 
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(authLogin).toHaveBeenCalledWith({
        email: testEmail,
        password: testPass,
      });
    });
  });
 
  // 4)
  it('should display errors when submitErrors is set', async () => {
    cleanup();
 
    const initialState = {
      auth: {
        errors: ['This is an error message'],
      },
    };
    const store = testStore(initialState);
 
    await waitFor(() => {
      render(
        <Provider store={store}>
          <Login />
        </Provider>
      );
    });
 
    expect(screen.getByTestId('submit-error')).toHaveTextContent(
      'This is an error message'
    );
  });
 
  // 5)
  it('should display validation errors for email', async () => {
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    // Leave email empty and try to submit
    fireEvent.change(passwordInput, { target: { value: 'test123' } });
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.getByText(/email is a required field/i)).toBeInTheDocument();
      
    });
  });
 
  //6)
  it('should display validation errors for password', async () => {
    const emailInput = screen.getByPlaceholderText('Email Address');
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    // Leave password empty and try to submit
    fireEvent.change(emailInput, { target: { value: 'test@xumo.com' } });
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.getByText(/password is a required field/i)).toBeInTheDocument();
    });
  });
 

  //7)
  it('should display validation error for invalid email format', async () => {
    const emailInput = screen.getByPlaceholderText('Email Address');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    // Enter invalid email
    fireEvent.change(emailInput, { target: { value: 'invalidemail' } });
    fireEvent.change(passwordInput, { target: { value: 'test123' } });
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.getByText(/email must be a valid email/i)).toBeInTheDocument();
    });
  });
 
  //8)
  it('should display multiple validation errors', async () => {
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    // Submit with both fields empty
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.getByText(/email is a required field/i)).toBeInTheDocument();
      expect(screen.getByText(/password is a required field/i)).toBeInTheDocument();
    });
  });
 

  //9)
  it('should clear validation errors when form is valid', async () => {
    const authLogin = jest.spyOn(auth, 'login');
    authLogin.mockImplementation(() => ({
      type: AUTH_LOGIN_SUCCESS,
      payload: {},
    }));
 
    const emailInput = screen.getByPlaceholderText('Email Address');
    const passwordInput = screen.getByPlaceholderText('Password');
    const submitButton = screen.getByRole('button', { name: 'Submit' });
 
    // First submit with empty fields to show errors
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.getByText(/email is a required field/i)).toBeInTheDocument();
    });
 
    // Now fill in valid data and submit
    fireEvent.change(emailInput, { target: { value: 'test@xumo.com' } });
    fireEvent.change(passwordInput, { target: { value: 'test123' } });
    fireEvent.click(submitButton);
 
    await waitFor(() => {
      expect(screen.queryByText(/email is a required field/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/password is a required field/i)).not.toBeInTheDocument();
    });
  });
 
  // 10)
  it('should update form data when inputs change', () => {
    const emailInput = screen.getByPlaceholderText('Email Address');
    const passwordInput = screen.getByPlaceholderText('Password');
 
    fireEvent.change(emailInput, { target: { value: 'new@email.com' } });
    fireEvent.change(passwordInput, { target: { value: 'newpass' } });
 
    expect(emailInput).toHaveValue('new@email.com');
    expect(passwordInput).toHaveValue('newpass');
  });
 
  describe('Legacy Login Dropdown', () => {
    it('should not show legacy login dropdown by default', () => {
      expect(screen.queryByTestId('legacy-login-dropdown')).not.toBeInTheDocument();
    });
 
    it('should render forgot password link', () => {
      const forgotPasswordLink = screen.getByRole('link', { name: /forgot password/i });
      expect(forgotPasswordLink).toBeInTheDocument();
      expect(forgotPasswordLink).toHaveAttribute('href', '/resetpass');
    });
 
    describe('when loginExpanded is false', () => {
      beforeEach(() => {
        cleanup();
      });
 
      it('should render legacy login dropdown', () => {
        const initialState = {
          auth: {
            errors: [],
          },
        };
        const store = testStore(initialState);
 
        render(
          <Provider store={store}>
            <Login initialLoginExpanded={false} />
          </Provider>
        );
 
        expect(screen.getByTestId('legacy-login-dropdown')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Legacy Login')).toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Email Address')).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Password')).not.toBeInTheDocument();
      });
 
      it('should expand login form when legacy login button is clicked', () => {
        const initialState = {
          auth: {
            errors: [],
          },
        };
        const store = testStore(initialState);
 
        render(
          <Provider store={store}>
            <Login initialLoginExpanded={false} />
          </Provider>
        );
 
        expect(screen.getByTestId('legacy-login-dropdown')).toBeInTheDocument();
 
        const legacyLoginButton = screen.getByDisplayValue('Legacy Login');
        fireEvent.click(legacyLoginButton);
 
        // After clicking, the form should expand and the dropdown should disappear
        expect(screen.queryByTestId('legacy-login-dropdown')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
      });
 
      it('should expand login form when chevron button is clicked', () => {
        const initialState = {
          auth: {
            errors: [],
          },
        };
        const store = testStore(initialState);
 
        render(
          <Provider store={store}>
            <Login initialLoginExpanded={false} />
          </Provider>
        );
 
        expect(screen.getByTestId('legacy-login-dropdown')).toBeInTheDocument();
 
        const chevronButton = screen.getByRole('button', { name: 'Expand legacy login' });
        fireEvent.click(chevronButton);
 
        // After clicking, the form should expand and the dropdown should disappear
        expect(screen.queryByTestId('legacy-login-dropdown')).not.toBeInTheDocument();
        expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
      });
    });
  });
 
  describe('Form Submission', () => {
    it('should call preventDefault on form submit', async () => {
      const authLogin = jest.spyOn(auth, 'login');
      authLogin.mockImplementation(() => ({
        type: AUTH_LOGIN_SUCCESS,
        payload: {},
      }));
 
      const emailInput = screen.getByPlaceholderText('Email Address');
      const passwordInput = screen.getByPlaceholderText('Password');
      const form = emailInput.closest('form');
 
      fireEvent.change(emailInput, { target: { value: 'test@xumo.com' } });
      fireEvent.change(passwordInput, { target: { value: 'test123' } });
 
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      const preventDefaultSpy = jest.spyOn(submitEvent, 'preventDefault');
 
      fireEvent(form, submitEvent);
 
      expect(preventDefaultSpy).toHaveBeenCalled();
    });
 
    it('should handle form submission via button click', async () => {
      const authLogin = jest.spyOn(auth, 'login');
      authLogin.mockImplementation(() => ({
        type: AUTH_LOGIN_SUCCESS,
        payload: {},
      }));
 
      const emailInput = screen.getByPlaceholderText('Email Address');
      const passwordInput = screen.getByPlaceholderText('Password');
      const submitButton = screen.getByRole('button', { name: 'Submit' });
 
      fireEvent.change(emailInput, { target: { value: 'user@xumo.com' } });
      fireEvent.change(passwordInput, { target: { value: 'pass456' } });
 
      fireEvent.click(submitButton);
 
      await waitFor(() => {
        expect(authLogin).toHaveBeenCalledWith({
          email: 'user@xumo.com',
          password: 'pass456',
        });
      });
    });
 
    it('should display form errors when login API call rejects with inner errors', async () => {
      const authLogin = jest.spyOn(auth, 'login');
      authLogin.mockImplementation(() => {
        const error = new Error(AUTH_LOGIN_FAILED);
        error.inner = [
          { path: 'email', message: 'email is not valid' },
          { path: 'password', message: 'password is too short' },
        ];
        throw error;
      });
 
      const emailInput = screen.getByPlaceholderText('Email Address');
      const passwordInput = screen.getByPlaceholderText('Password');
      const submitButton = screen.getByRole('button', { name: 'Submit' });
 
      fireEvent.change(emailInput, { target: { value: 'user@xumo.com' } });
      fireEvent.change(passwordInput, { target: { value: 'short' } });
 
      fireEvent.click(submitButton);
 
      await waitFor(() => {
        expect(authLogin).toHaveBeenCalledWith({
          email: 'user@xumo.com',
          password: 'short',
        });
      });
 
      await waitFor(() => {
        expect(screen.getByText('Email is not valid')).toBeInTheDocument();
        expect(screen.getByText('Password is too short')).toBeInTheDocument();
      });
    });
 
    it('should reset form errors when login API call rejects without inner errors', async () => {
      const authLogin = jest.spyOn(auth, 'login');
      authLogin.mockImplementation(() => {
        throw new Error(AUTH_LOGIN_FAILED);
      });
 
      const emailInput = screen.getByPlaceholderText('Email Address');
      const passwordInput = screen.getByPlaceholderText('Password');
      const submitButton = screen.getByRole('button', { name: 'Submit' });
 
      fireEvent.change(emailInput, { target: { value: 'user@xumo.com' } });
      fireEvent.change(passwordInput, { target: { value: 'pass123' } });
 
      fireEvent.click(submitButton);
 
      await waitFor(() => {
        expect(authLogin).toHaveBeenCalledWith({
          email: 'user@xumo.com',
          password: 'pass123',
        });
      });
 
      await waitFor(() => {
        expect(screen.queryByText(/email is not valid/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/password is too short/i)).not.toBeInTheDocument();
      });
    });
  });
 
  describe('PropTypes', () => {
    it('should handle null submitErrors', async () => {
      cleanup();
 
      const initialState = {
        auth: {
          errors: [],
        },
      };
      const store = testStore(initialState);
 
      await waitFor(() => {
        render(
          <Provider store={store}>
            <Login submitErrors={null} />
          </Provider>
        );
      });
 
      expect(screen.queryByTestId('submit-error')).not.toBeInTheDocument();
    });
 
    it('should handle empty string submitErrors', async () => {
      cleanup();
 
      const initialState = {
        auth: {
          errors: [],
        },
      };
      const store = testStore(initialState);
 
      await waitFor(() => {
        render(
          <Provider store={store}>
            <Login submitErrors="" />
          </Provider>
        );
      });
 
      expect(screen.queryByTestId('submit-error')).not.toBeInTheDocument();
    });
 
    it('should handle undefined initialLoginExpanded (default parameter)', async () => {
      cleanup();
 
      const initialState = {
        auth: {
          errors: [],
        },
      };
      const store = testStore(initialState);
 
      await waitFor(() => {
        render(
          <Provider store={store}>
            <Login initialLoginExpanded={undefined} />
          </Provider>
        );
      });
 
      // Should default to true (form expanded)
      expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
      expect(screen.queryByTestId('legacy-login-dropdown')).not.toBeInTheDocument();
    });
 
    it('should handle true initialLoginExpanded explicitly', async () => {
      cleanup();
 
      const initialState = {
        auth: {
          errors: [],
        },
      };
      const store = testStore(initialState);
 
      await waitFor(() => {
        render(
          <Provider store={store}>
            <Login initialLoginExpanded />
          </Provider>
        );
      });
 
      // Form should be expanded
      expect(screen.getByPlaceholderText('Email Address')).toBeInTheDocument();
      expect(screen.queryByTestId('legacy-login-dropdown')).not.toBeInTheDocument();
    });
  });
});
 
 