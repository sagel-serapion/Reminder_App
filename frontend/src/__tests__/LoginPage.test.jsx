
/*
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import { describe, expect, it, test } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import * as authApi from "../api/auth";


vi.mock("../api/auth.js");


const renderLogin = () => 

    render (
        <AuthProvider>
            <MemoryRouter>
                 <LoginPage />
            </MemoryRouter>
        </AuthProvider>   
    )


const makeToken = (role) => {
    const payload = btoa(JSON.stringify({role}))
    return `fakeheader.${payload}.fakesig`
}


it()
// stage 1  -- render test
test('renders email field' ,() => {
    renderLogin()

    expect( screen.getByLabelText(/email address/i)).toBeInTheDocument();
   
})

test('renders password field' , () => {
    renderLogin()
    screen.getByLabelText(/^password$/i)
})

test('renders the sign in button' , ()=> {
    renderLogin()
    screen.getByRole('button',{name: /sign in/i})
})

test('renders the create account link', () => {
    renderLogin()
    screen.getByText(/don't have an account/i)
})

//Stage 2 - User Interaction

//findByText(...)         → async, WAITS for element to appear  → use after user actions
//getByText(...)          → sync, expects element NOW           → use for static content  
//queryByText(...)        → sync, returns null if missing       → use to assert absence

test('shows validation errors when submitted empty', async() => {

    const user = userEvent.setup();
    renderLogin()

    await user.click(screen.getByRole('button',{name: /sign in/i}))

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()

})

test('type an incorrect email' , async() => {

    renderLogin();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/Email address/i),"incorrectEmail")
    await user.click(screen.getByRole('button',{name: /sign in/i}))

    expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();

})

test('Correct Login and Password', async()=> {

    renderLogin();
    const user =  userEvent.setup();

   await user.type(screen.getByLabelText(/Email address/i),"serapionlearn@gmail.com")
   await user.type(screen.getByLabelText(/^Password$/i),"hello123")

   await  user.click(screen.getByRole('button',{name: /sign in/i}))

    expect(screen.queryByText(/enter a valid email/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Password is required/i)).not.toBeInTheDocument();


})

// Stage 3

test('shows login with wrong credentials and checks if the error is in The DOM ', async() => {

    renderLogin();

    const user = userEvent.setup();

    authApi.loginRequest.mockRejectedValue({ 
        response : { data : {message : "Invalid credentials"}}}
    );

    await user.type(screen.getByLabelText(/Email address/i),"serapion@gmail.com")
    await user.type(screen.getByLabelText(/^Password$/i),"hello")
    await user.click(screen.getByRole('button', {name : /sign in/i}))

    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument()


})

test (' shows login with wrong credentials and make sures the error disappers when given valid credentials'
    , async() => {
        renderLogin();

    const user = userEvent.setup();

    authApi.loginRequest.mockRejectedValue({ 
        response : { data : {message : "Invalid credentials"}}}
    );

    await user.type(screen.getByLabelText(/Email address/i),"wrong@gmail.com")
    await user.type(screen.getByLabelText(/^Password$/i),"hello")
    await user.click(screen.getByRole('button', {name : /sign in/i}))

    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();

    authApi.loginRequest.mockResolvedValue({token : makeToken('ROLE_USER')})
    
    await user.click(screen.getByRole('button', {name : /sign in/i}))
    expect( screen.queryByText(/invalid credentials/i)).not.toBeInTheDocument();


    }
)

// stage 4 

test('disables submit button while submitting', async()=> {

    authApi.loginRequest.mockImplementation(() => new Promise(() => {}));

    renderLogin();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Email address/i),"serapion@gmail.com");
    await user.type(screen.getByLabelText(/^Password$/i),"hello123");
    await user.click(screen.getByRole('button', {name : /sign in/i}));

    const btn = await screen.getByRole('button', {name : /signing in/i});
    expect(btn).toBeDisabled();

})

test('error box is announced to screen readers', async () => {
  authApi.loginRequest.mockRejectedValue({
    response: { data: { message: 'Something went wrong' } }
  })

  const user = userEvent.setup()
  renderLogin()

  await user.type(screen.getByLabelText(/email address/i), 'x@x.com')
  await user.type(screen.getByLabelText(/^password$/i), 'pw')
  await user.click(screen.getByRole('button', { name: /sign in/i }))

  // role="alert" makes screen readers announce the error automatically
  // This test will FAIL until you add role="alert" to your error div
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent(/something went wrong/i)
})

*/

import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import { AuthProvider } from '../context/AuthContext';
import userEvent from '@testing-library/user-event';


const renderLoginPage = () =>

  render(
    <AuthProvider>
         <MemoryRouter>
             <LoginPage />
        </MemoryRouter>
    </AuthProvider>
   
  );

describe('<LoginPage/> ', () => {


    beforeEach(async () => { 
        await renderLoginPage(); 
    });

    afterEach(() => { 
        jest.clearAllMocks();
         cleanup();
     });


    describe('rendering' , ()=> {

        it('the email input', () => {
                expect(screen.getByRole('textbox', { name: /email address/i }))
                .toBeInTheDocument();
        });

        it(' the password ' , () => {
                expect(screen.getByPlaceholderText(/Enter your password/i))
                .toBeInTheDocument();
        })

        it(' the sign in ', () => {
                expect(screen.getByRole('button',{name : /Sign in/i}))
                .toBeInTheDocument();
        })

        it(' the signup link' , () => {
                expect(screen.getByText(/Don't have an account/i))
                .toBeInTheDocument();
        })


    })

    describe('validating',()=>{

        it('the submit without email and only password', async()=>{

                fireEvent.change( screen.getByLabelText(/^Password$/i),{ target: { value: 'hello123' } } )
                fireEvent.click(screen.getByRole('button',{name: /Sign in/i}))

                expect( await screen.findByText(/email is required/i)).toBeInTheDocument();
            
        })

        it('the submit without password with only email' , async() => {

                fireEvent.change(screen.getByLabelText(/email address/i) , {target : {value : "serapionlearn@gmail.com"}})
                fireEvent.click(screen.getByRole('button',{name: /Sign in/i}))

                expect( await screen.findByText(/password is required/i)).toBeInTheDocument();
        })
    })
    

});




