import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState } from "react";

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [labelStyle, setLabelStyle] = useState('block py-4 text-left pl-10');

    axios.defaults.withCredentials = true;

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:3000/login', {username, password})

            if (response.status === 200) {
                navigate('/main')
            }
        } catch (error) {
            if (error) {
                console.log(error)
                setUsername('');
                setPassword('');
                setErrorMsg(' - Invalid username or password');
                setLabelStyle('block py-4 text-left pl-10 text-red-400');
            }
        }
    }

    return (
        <div>
             <div className="">
            <div className="h-screen flex flex-col bg-zinc-800">
                <h1 className="text-left absolute z-0 pl-4 pt-4 text-white text-2xl font-medium">Chat App</h1>
                <div className="flex items-center h-screen  mx-auto">
                    <div className="container mx-auto my-12 max-sm:w-80 w-[450px] bg-zinc-900 text-zinc-400 rounded-lg max-sm:px-0 px-2 py-6">
                        <h1 className="text-2xl text-white">Sign in</h1>
                        <form onSubmit={handleLogin}>
                            <label className={labelStyle}>Username <span className="text-red-400">{errorMsg}</span></label>
                            <input type="text" value={username} required placeholder="Username" className="block border-2 w-4/5 mx-auto rounded-md h-10 py-4 bg-zinc-950 border-transparent" onChange={(e) => {setUsername(e.target.value)}} />
                            <label className={labelStyle}>Password <span className="text-red-400">{errorMsg}</span></label>
                            <input type="password" value={password} required placeholder="Password" className="block border-2 w-4/5 mx-auto rounded-md h-10 py-4 bg-zinc-950 border-transparent" onChange={(e) => {setPassword(e.target.value)}} />
                            <button type="submit" className="bg-white text-black my-4 w-4/5 h-10 font-medium text-lg rounded-md hover:opacity-90">Log in</button>
                            <p className="text-left pl-10">Don't have an account?<span className="text-white cursor-pointer hover:opacity-90" onClick={() => {navigate('/register')}}> Register</span></p>
                        </form>
                    </div>
                </div>
            </div>
            
            
            
        </div>
        </div>
    )
}

export default Login;