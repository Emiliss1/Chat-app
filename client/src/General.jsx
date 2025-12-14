import React, { useEffect, useRef, useState } from "react";
import { IoChatboxSharp } from "react-icons/io5";
import io from "socket.io-client";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const socket = io("http://localhost:3000");

function General() {
  const [message, setMessage] = useState("");
  const [msgId, setMsgId] = useState();
  const [sender, setSender] = useState("");
  const [senderImg, setSenderImg] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [date, setDate] = useState(new Date());
  const [senderDate, setSenderDate] = useState(date.toLocaleDateString());
  const [senderDay, setSenderDay] = useState(date.getDate());
  const [senderTime, setSenderTime] = useState(
    date.toLocaleTimeString("en-US", { hour12: false })
  );
  const newTime = senderTime.substring(0, senderTime.length - 3);
  const [msgSent, setMsgSent] = useState("");
  const [isPanelOpen, setIsPanelOpen] = useState(null);

  axios.defaults.withCredentials = true;

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      await axios
        .get("http://localhost:3000/login")
        .then((response) => {
          setMsgId(response.data.user[0].id);
          setSender(response.data.user[0].username);
          setSenderImg(response.data.user[0].profileimg);
          fetchMessages();
        })
        .catch((err) => {
          if (err.status === 401) {
            navigate("/");
          }
        });

      await axios
        .get("http://localhost:3000/users")
        .then((response) => {
          setUsers(response.data.result);
        })
        .catch((error) => {
          if (error.status === 401) {
            navigate("/");
          }
        });
    };

    fetchData();

    const socketFunc = async () => {
      try {
        socket.on("receive_message", (data) => {
          setMessages((prevMessages) => [...prevMessages, data]);
          setMsgSent((prevMessages) => [...prevMessages, data]);
        });
      } catch (error) {
        if (error.status === 401) {
          navigate("/");
        }
      }
    };
    socketFunc();

    return () => socket.off("receive_message");
  }, [messages]);

  const containerRef = useRef(null);

  useEffect(() => {
    const element = containerRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [msgSent]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get("http://localhost:3000/message");
      setMessages(response.data);
      setMsgSent("sent");
    } catch (error) {
      if (error.status === 401) {
        navigate("/");
      }
      console.log(error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (message.trim() === "") return;

    const data = {
      msgId,
      sender,
      message,
      senderImg,
      senderDate,
      senderDay,
      newTime,
    };

    try {
      socket.emit("send_message", data);
      setMessage("");
    } catch (error) {
      console.log("socket error", error);
      if (error.status === 401) {
        navigate("/");
      }
    }
  };

  const handleUserPanel = (index) => {
    setIsPanelOpen((prev) => (prev === index ? null : index));
  };

  const Ids = () => {
    const messageIds = messages.map((msg) => {
      const userIds = users.find((userId) => userId.id === msg.senderid);
      return {
        ...msg,
        userIds: userIds || null,
      };
    });
    return messageIds;
  };

  return (
    <div className="grow flex flex-col border-r-4 border-zinc-800 relative h-screen overflow-x-hidden">
      <div className="h-12 border-b flex shrink-0 bg-zinc-800 items-center border-neutral-900 text-zinc-300 w-full">
        <IoChatboxSharp className="ml-8" />{" "}
        <h2 className="font-medium pl-2">General</h2>
      </div>
      <div
        ref={containerRef}
        className="w-full flex flex-col shrink h-max overflow-y-auto relative overflow-x-hidden break-all"
      >
        <div className="h-screen"></div>
        {Ids().map((msg, index) => (
          <div
            key={index}
            className="w-full flex mb-2 hover:bg-[#232325] text-left mx-auto h-fit"
          >
            <img
              className="w-11 h-11 mt-2 ml-16 rounded-3xl cursor-pointer"
              onClick={() => {
                handleUserPanel(index);
              }}
              src={
                msg.userIds?.profileimg
                  ? `http://localhost:3000/uploads/${msg.userIds.profileimg}`
                  : `http://localhost:3000/uploads/${msg.senderImg}`
              }
            ></img>
            <div className="flex flex-col mt-2 pl-4 pb-2">
              <div className="flex items-center">
                <p
                  className="font-medium cursor-pointer"
                  onClick={() => {
                    handleUserPanel(index);
                  }}
                >
                  {msg.userIds?.username || msg.sender}
                </p>
                <p className="ml-2 text-xs font-medium text-zinc-500">
                  {msg?.day == date.getDate()
                    ? "Today"
                    : msg?.day == date.getDate() - 1
                    ? "Yesterday"
                    : msg.date}{" "}
                  {msg.time}
                </p>
              </div>
              <p className="text-zinc-300 pr-40">{msg.message}</p>
              {isPanelOpen === index && (
                <div>
                  <div className="w-64 h-72 bg-zinc-900 rounded-xl absolute  -mt-64">
                    <div className="w-64 h-24 bg-zinc-700 rounded-t-xl"></div>
                    <div className="flex ml-4 -mt-14">
                      <img
                        src={
                          msg.userIds?.profileimg
                            ? `http://localhost:3000/uploads/${msg.userIds.profileimg}`
                            : `http://localhost:3000/uploads/${msg.senderImg}`
                        }
                        className="w-[90px] h-[90px] border-[6px] border-zinc-900 rounded-full"
                      ></img>
                      <div className="flex items-center justify-center w-7 h-7 bg-zinc-900 mt-14 -ml-6 rounded-full">
                        {(() => {
                          if (msg.userIds.userstatus === "online") {
                            if (msg.userIds.statuspref === "online") {
                              return (
                                <div>
                                  <div className="w-4 h-4 bg-green-600 rounded-full relative z-20"></div>
                                </div>
                              );
                            } else if (msg.userIds.statuspref === "offline") {
                              return (
                                <div>
                                  <div className="w-4 h-4 bg-transparent rounded-full border-[4px] border-neutral-500 relative z-20"></div>
                                </div>
                              );
                            } else {
                              return (
                                <div>
                                  <div className="w-4 h-4 bg-red-600 rounded-full relative z-20"></div>
                                </div>
                              );
                            }
                          } else {
                            return (
                              <div>
                                <div className="w-4 h-4 bg-transparent rounded-full border-[4px] border-neutral-500 relative z-20"></div>
                              </div>
                            );
                          }
                        })()}
                      </div>
                    </div>
                    <p className="font-medium text-zinc-200 text-xl pt-2 pl-6">
                      {msg.userIds?.username || msg.sender}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        <div className="mb-8"></div>
      </div>
      <div className="w-full relative z-100 shrink-0 -mt-4 h-20">
        <form onSubmit={handleSendMessage}>
          <input
            value={message}
            className="w-11/12 h-12 text-lg px-4 rounded-lg bg-zinc-700 focus:outline-none text-zinc-300"
            placeholder="Send message"
            onChange={(e) => {
              setMessage(e.target.value);
            }}
          />
        </form>
      </div>
    </div>
  );
}

export default General;
