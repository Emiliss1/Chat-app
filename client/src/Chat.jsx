import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

function Chat({ chatId }) {
  const [friend, setFriend] = useState();
  const [user, setUser] = useState();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [msgSent, setMsgSent] = useState("");

  const navigate = useNavigate();

  const socket = io("http://localhost:3000");

  useEffect(() => {
    const getUser = async () => {
      try {
        const response = await axios.get("http://localhost:3000/login");
        console.log("user sender", response);

        if (response) {
          setUser(response.data.user[0]);
        }
      } catch (err) {}
    };

    getUser();

    const getFriend = async () => {
      try {
        console.log(chatId);
        const response = await axios.get(
          `http://localhost:3000/getchat/${chatId}`
        );
        console.log(response);

        if (response) {
          setFriend(response.data[0]);
        }
      } catch (err) {
        console.log(err);
        if (err.status === 401) {
          navigate("/");
        }
      }
    };
    getFriend();

    const fetchMessages = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/getfriendmessages/${chatId}`
        );

        console.log("friend messages", response);
        if (response) {
          setMessages(response.data);
        }
      } catch (err) {
        if (err.status === 401) {
          navigate("/");
        }
      }
    };
    fetchMessages();

    const socketFunc = async () => {
      try {
        socket.on("receive_friend_messages", (data) => {
          console.log("receive msg", data);
          setMessages((prevMessages) => [...prevMessages, data]);
          setMsgSent(data);
        });
      } catch (error) {
        if (error.status === 401) {
          navigate("/");
        }
      }
    };
    socketFunc();

    return () => socket.off("receive_friend_messages");
  }, [chatId]);

  const containerRef = useRef(null);

  useEffect(() => {
    const element = containerRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [msgSent]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    const data = {
      chatId,
      sender: user.id,
      message,
    };

    try {
      socket.emit("send_friend_message", data);
      setMessage("");
    } catch (err) {
      console.log(err);
      if (err.status === 401) {
        navigate("/");
      }
    }
  };

  const handleRemoveFriend = async () => {
    try {
      const response = await axios.delete(
        `http://localhost:3000/unfriend/${chatId}`
      );

      if (response) {
        window.location.reload();
      }
    } catch (err) {
      console.log(err);
      if (err.status === 401) {
        navigate("/");
      }
    }
  };

  return (
    <div className="flex grow h-screen flex-col">
      <div className="flex h-max text-xl items-center gap-2 px-2 py-2 border-b-[1.5px] border-zinc-950  w-full">
        <img
          className="w-10 h-10 rounded-full"
          src={`http://localhost:3000/uploads\\${friend?.profileimg}`}
          alt=""
        />
        <div className="flex items-center justify-center w-4 h-4 bg-zinc-900 mt-6 -ml-5 rounded-full">
          <div
            className={
              friend?.userstatus === "online"
                ? "w-3 h-3 bg-green-600 rounded-full  relative z-20"
                : friend?.userstatus === "offline"
                ? "w-3 h-3 bg-transparent rounded-full border-[3px] border-neutral-500 relative z-20"
                : "w-3 h-3 bg-red-600 rounded-full  relative z-20"
            }
          ></div>
        </div>
        <p>{friend?.username}</p>
        <button
          onClick={handleRemoveFriend}
          className="w-28 ml-auto mr-8 h-9 bg-white text-zinc-800 text-base rounded-md font-bold hover:bg-zinc-200"
        >
          Unfriend
        </button>
      </div>
      <div
        ref={containerRef}
        className="w-11/12 mx-auto h-max flex flex-col shrink overflow-y-auto overflow-x-hidden gap-4 py-4  relative"
      >
        {messages.length > 0 &&
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex flex-col ${
                msg.sender === user?.id ? "self-end mr-8" : "self-start"
              } w-max gap-1 h-max`}
            >
              <div
                className={`flex ${
                  msg.sender === user?.id ? "self-end" : "self-start"
                } items-center  gap-2`}
              >
                <img
                  className="w-10 h-10 rounded-full"
                  src={`http://localhost:3000/uploads\\${msg.user[0]?.profileimg}`}
                  alt=""
                />
                <p className="text-zinc-200 text-lg">{msg.user[0]?.username}</p>
              </div>
              <div
                className={`px-2  ${
                  msg.sender === user?.id
                    ? "self-end bg-zinc-950/80 "
                    : "self-start bg-zinc-900 "
                } py-2 rounded-md w-11/12 h-max`}
              >
                <p className="break-all text-start ">{msg.message}</p>
              </div>
            </div>
          ))}
      </div>
      <div className="w-full relative z-100 shrink-0 mt-auto h-20">
        <form onSubmit={handleSendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-11/12 h-12 text-lg px-4 rounded-lg bg-zinc-700 focus:outline-none text-zinc-300"
            placeholder="Send message"
          />
        </form>
      </div>
    </div>
  );
}

export default Chat;
