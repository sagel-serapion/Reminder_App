import axios from 'axios';

const api = axios.create({
    baseURL:"http://localhost:8082",
    headers: {
        "Content-Type": "application/json"
    },

});

//Automatically add token to request header if exists

// Automatically add token to request header if exists


api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    
    // Check that token exists AND is not a literal string of "undefined" or "null"
        if (token && token !== "undefined" && token !== "null") {
        config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;

}, (error) => {
    return Promise.reject(error);
});

// Automatically handle 401 Unauthorized responses by 
// redirecting to login page and removing token from localStorage

api.interceptors.response.use(
    (response) => response,
    (error) => { 
        if (  error.response?.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);


export async function loginRequest(loginData) {

    const { data } = await api.post("/api/auth/login", loginData);

    return data;
    
}

export async function signupRequest(signupData) {

    const {data}  = await api.post("/api/auth/signup", signupData);

    return data;
    
}

export default api;