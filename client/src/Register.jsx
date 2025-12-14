import React from "react";
import { useState} from "react";
import axios from 'axios'
import './styles.css';
import { useNavigate } from "react-router-dom";

function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confPassword, setConfPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [matchErr, setMatchErr] = useState('');
    const [labelStyle, setLabelStyle] = useState('block py-4 text-left pl-10');
    const [labelPassStyle, setLabelPassStyle] = useState('block py-4 text-left pl-10');

    axios.defaults.withCredentials = true;

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post('http://localhost:3000/register', {username, password, confPassword})

            if(response.status === 200) {
                navigate('/');
            }

        } catch (error) {
            console.log(error)
            if (error.status === 400) {
                setErrorMsg(' - Account with this username already exists');
                setUsername('');
                setPassword('');
                setLabelStyle('block py-4 text-left pl-10 text-red-400')
            } else if (error.status === 401) {
                setMatchErr(" - Passwords don't match");
                setLabelPassStyle('block py-4 text-left pl-10 text-red-400')
            }
        }
    }

    return (
        <div className="">
            <div className="h-screen flex flex-col bg-zinc-800">
                <h1 className="text-left absolute z-0 pl-4 pt-4 text-white text-2xl font-medium">Chat App</h1>
                <div className="flex items-center h-screen  mx-auto">
                    <div className="container mx-auto my-12 max-sm:w-80 w-[450px] bg-zinc-900 text-zinc-400 rounded-lg max-sm:px-0 px-2 py-6">
                        <h1 className="text-2xl text-white">Create an account</h1>
                        <form onSubmit={handleRegister}>
                            <label className={labelStyle}>Username <span className="text-red-400">{errorMsg}</span></label>
                            <input type="text" value={username} minLength={4} maxLength={20} required placeholder="Username" className="block border-2 w-4/5 mx-auto rounded-md h-10 py-4 bg-zinc-950 border-transparent" onChange={(e) => {setUsername(e.target.value)}} />
                            <label className="block py-4 text-left pl-10">Password</label>
                            <input type="password" value={password} minLength={6} maxLength={30} required placeholder="Password" className="block border-2 w-4/5 mx-auto rounded-md h-10 py-4 bg-zinc-950 border-transparent" onChange={(e) => {setPassword(e.target.value)}} />
                            <label className={labelPassStyle}>Confirm password <span className="text-red-400">{matchErr}</span></label>
                            <input type="password" value={confPassword} minLength={6} maxLength={30} required placeholder="Confirm password" className="block border-2 w-4/5 mx-auto rounded-md h-10 py-4 bg-zinc-950 border-transparent" onChange={(e) => {setConfPassword(e.target.value)}} />
                            <button type="submit" className="bg-white text-black my-4 w-4/5 h-10 font-medium text-lg rounded-md hover:opacity-90">Register</button>
                            <p className="text-left pl-10">Already have an account?<span className="text-white cursor-pointer hover:opacity-90" onClick={() => {navigate('/')}}> Sign in</span></p>
                        </form>
                    </div>
                </div>
            </div>                     
        </div>
    )
}

export default Register;