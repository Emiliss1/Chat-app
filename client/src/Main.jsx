import React, { lazy, Suspense } from "react";
import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DiAptana } from "react-icons/di";
import { IoChatboxSharp } from "react-icons/io5";
import { FaSearch } from "react-icons/fa";
import { IoMdPersonAdd } from "react-icons/io";
import { BsFillPersonCheckFill } from "react-icons/bs";
import { BsFillPersonXFill } from "react-icons/bs";
import { FaUserFriends } from "react-icons/fa";
import General from "./General";

// const General = lazy(() => import("./General"));
const Settings = lazy(() => import("./Settings"));
const Chat = lazy(() => import("./Chat"));

const renderLoader = () => <p className="text-2xl text-zinc-100">Loading</p>;

function Main() {
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState();
  const [settings, setSettings] = useState(false);
  const [profileImg, setProfileImg] = useState("");
  const [component, setComponent] = useState(<General />);
  const [userStatus, setUserStatus] = useState("");
  const [activeStatus, setActiveStatus] = useState("");
  const [searchUsers, setSearchUsers] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState(false);
  const [searchBar, setSearchBar] = useState(true);
  const [friendReq, setFriendReq] = useState(false);
  const [friendReqs, setFriendReqs] = useState([]);
  const [friends, setFriends] = useState([]);
  const [activeFriend, setActiveFriend] = useState();

  const navigate = useNavigate();

  axios.defaults.withCredentials = true;

  useEffect(() => {
    const getLoggerUser = async () => {
      await axios
        .get("http://localhost:3000/login")
        .then((response) => {
          setUsername(response.data.user[0].username);
          setUserId(response.data.user[0].id);
          setUserStatus("online");
          loggedOff(response.data.user[0].id, "offline");
          console.log("component", component);
        })
        .catch((err) => {
          if (err.status === 401) {
            navigate("/");
          }
        });
    };

    getLoggerUser();
  }, []);

  useEffect(() => {
    if (userId) {
      axios
        .get(`http://localhost:3000/api/user/${userId}`)
        .then((response) => {
          setProfileImg(
            `http://localhost:3000/uploads/${response.data.imgData}`
          );
          if (response.data.userStatus === "online") {
            setActiveStatus("w-3 h-3 bg-green-600 rounded-full  relative z-20");
          } else if (response.data.userStatus === "offline") {
            setActiveStatus(
              "w-3 h-3 bg-transparent rounded-full border-[3px] border-neutral-500 relative z-20"
            );
          } else {
            setActiveStatus("w-3 h-3 bg-red-600 rounded-full  relative z-20");
          }
        })
        .catch((error) => {
          console.error("Error fetching profile image:", error);
          if (error.status === 401) {
            navigate("/");
          }
        });
    }

    axios
      .get(`http://localhost:3000/requestusers/${userId}`)
      .then((response) => {
        console.log("tralala", response);
        setUsers(response.data.finalUsers);
      })
      .catch((error) => {
        if (error.status === 401) {
          navigate("/");
        }
      });

    const getFriendRequests = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/getrequests/${userId}`
        );
        console.log(response);
        if (response) {
          setFriendReqs(response.data);
        }
      } catch (err) {
        console.log(err);
        if (err.status === 401) {
          navigate("/");
        }
      }
    };

    getFriendRequests();

    const getFriends = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/getfriends/${userId}`
        );
        console.log("friends", response);
        if (response) {
          setFriends(response.data);
        }
      } catch (err) {
        console.log(err);
        if (err.status === 401) {
          navigate("/");
        }
      }
    };
    getFriends();
  }, [userId]);

  async function loggedStatus() {
    try {
      const response = await axios.post("http://localhost:3000/userstatus", {
        userId,
        userStatus,
      });

      if (response.status === 200) {
        console.log("liuks");
      }
    } catch (error) {
      console.log(error);
    }
  }
  loggedStatus();

  async function loggedOff(userIdData, userStatusData) {
    const timeout = setTimeout(async () => {
      setUserStatus("offline");
      try {
        const response = await axios.post("http://localhost:3000/userstatus", {
          userIdData,
          userStatusData,
        });

        if (response.status === 200) {
          console.log("liuks");
        }
      } catch (error) {
        console.log(error);
      }
    }, 1000 * 60 * 60);
  }

  const handleSettings = () => {
    setSettings(!settings);
  };

  const handleLogout = async () => {
    try {
      const response = await axios.post("http://localhost:3000/logout");

      if (response.status === 200) {
        setUserStatus("offline");

        try {
          const response = await axios.post(
            "http://localhost:3000/userstatus",
            { userId, userStatus }
          );

          if (response.status === 200) {
            console.log("liuks");
          }
        } catch (error) {
          console.log(error);
        }

        navigate("/");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleSearchUsers = (e) => {
    const searchUser = e.target.value;
    setSearchUsers(searchUser);
    console.log("patapim", users);

    const filteredUser = users.filter((user) =>
      user.username.toLowerCase().includes(searchUser.toLowerCase())
    );
    console.log("nuotrauka", filteredUser);
    setFilteredUsers(filteredUser);
  };

  const handleFilter = () => {
    setFilter(!filter);
  };

  const handleSearch = () => {
    setSearchBar(true);
    setFriendReq(false);
  };

  const handeFriendReq = () => {
    setFriendReq(true);
    setSearchBar(false);
    setSearchUsers("");
  };

  const handleSendRequest = async (user, index) => {
    const data = {
      senderid: userId,
      receiverid: user.id,
    };
    try {
      const response = await axios.post("http://localhost:3000/sendrequest", {
        data,
      });
      console.log(response);
      if (response) {
        setFilteredUsers((filterUser) =>
          filterUser.map((fUser) => {
            if (fUser.id === user.id) {
              fUser.invited = true;
              return fUser;
            } else {
              return fUser;
            }
          })
        );
      }
    } catch (err) {
      console.log(err);
      if (err.status === 401) {
        navigate("/");
      }
    }
  };

  const handleDeclineRequest = async (request, index, type) => {
    console.log(request);
    try {
      const response = await axios.delete(
        `http://localhost:3000/deleterequest/${request.requestId}`
      );
      console.log(response);
      if (response) {
        if (type === "friend") {
          setFriendReqs((friend) => friend.filter((_, i) => i !== index));
        } else {
          setFilteredUsers((filterUser) =>
            filterUser.map((fUser) => {
              if (fUser.id === request.id) {
                fUser.invited = false;
                return fUser;
              } else {
                return fUser;
              }
            })
          );
        }
      }
    } catch (err) {
      console.log(err);
      if (err.status === 401) {
        navigate("/");
      }
    }
  };

  const handleAcceptRequest = async (request, index) => {
    const data = {
      user1: userId,
      user2: request.id,
      requestId: request.requestId,
    };
    try {
      const response = await axios.post("http://localhost:3000/addfriend", {
        data,
      });
      console.log("friend accepted", response);
      if (response) {
        setFriendReqs((friend) => friend.filter((_, i) => i !== index));
        const friendData = response.data[0];
        setFriends([...friends, friendData]);
      }
      console.log(response);
    } catch (err) {
      console.log(err);
      if (err.status === 401) {
        navigate("/");
      }
    }
  };

  const handleFriendChat = (friend, index) => {
    setComponent(<Chat chatId={friend.chatId} />);
    setActiveFriend(index);
    console.log("logged friend", friend);
  };

  return (
    <div className="bg-zinc-800 w-full text-white">
      <div className="flex">
        <div className="bg-zinc-900 h-screen flex flex-col w-72">
          <div className="bg-zinc-900 h-full">
            <div className="h-12 flex items-center justify-center bg-[#141414]">
              <h1 className="font-medium text-lg"> Chat App</h1>
            </div>
            <div
              className={
                component.type.name == "General"
                  ? "h-10 flex items-center bg-zinc-800 w-64 mx-auto text-zinc-300 border-zinc-700 mt-4 rounded-md cursor-pointer hover:bg-zinc-800 hover:text-zinc-300"
                  : "h-10 flex items-center bg-zinc-900 w-64 mx-auto text-zinc-400 border-zinc-700 mt-4 rounded-md cursor-pointer hover:bg-zinc-800 hover:text-zinc-300"
              }
              onClick={() => {
                setComponent(<General />);
                setActiveFriend("");
              }}
            >
              <IoChatboxSharp className="ml-8" />{" "}
              <h2 className="pl-2 font-medium"> General</h2>
            </div>
            <div className="border-b-2 border-zinc-700 w-64 mx-auto mt-2"></div>
            <button
              className="w-64 h-10 bg-white text-zinc-800 font-medium text-lg rounded-lg mt-8 hover:opacity-90"
              onClick={handleFilter}
            >
              Add friends
            </button>
            {filter && (
              <div>
                <div className="flex w-64 justify-between mx-auto items-center mt-4">
                  <button
                    className="h-8 w-[120px] bg-zinc-700 pl-6 flex justify-around items-center text-zinc-100 font-medium rounded-sm hover:opacity-90"
                    onClick={handleSearch}
                  >
                    Search
                    <FaSearch className="text-white " />
                  </button>
                  <button
                    className="h-8 w-[120px] bg-indigo-600 text-zinc-100 font-medium rounded-sm hover:opacity-90"
                    onClick={handeFriendReq}
                  >
                    Friend requests
                  </button>
                </div>
                {searchBar && (
                  <div className="flex items-center justify-center">
                    <input
                      className="mt-4 h-8  rounded-lg w-64 bg-zinc-950 text-white placeholder-zinc-500 pl-3 pr-9 font-medium"
                      value={searchUsers}
                      placeholder="Search"
                      type="text"
                      onChange={handleSearchUsers}
                    />
                    <FaSearch className="ml-52 mt-4 text-zinc-500 absolute" />
                  </div>
                )}
                {friendReq && (
                  <div className="mt-4">
                    {friendReqs.length > 0 ? (
                      friendReqs.map((request, index) => (
                        <div
                          className="flex w-11/12 mt-2 mx-auto gap-2 items-center"
                          key={index}
                        >
                          <img
                            className="ml-2 w-10 h-10 rounded-full "
                            src={`http://localhost:3000/uploads\\${request.profileimg}`}
                            alt=""
                          />
                          <p className="text-zinc-300 font-medium">
                            {request.username}
                          </p>
                          <button
                            onClick={() => handleAcceptRequest(request, index)}
                            className="w-14 h-8 ml-auto -mr-6 rounded-md text-zinc-800 flex text-xl items-center justify-center bg-zinc-100 hover:opacity-90"
                          >
                            <BsFillPersonCheckFill />
                          </button>
                          <button
                            onClick={() =>
                              handleDeclineRequest(request, index, "friend")
                            }
                            className="w-14 h-8 ml-auto mr-2 rounded-md text-zinc-800 flex text-xl items-center justify-center bg-red-500 hover:opacity-90"
                          >
                            <BsFillPersonXFill />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div>
                        <p className="text-zinc-500 font-medium">
                          You have no friend requests
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {searchUsers.length === 0 ? (
                  <p></p>
                ) : filteredUsers.length === 0 ? (
                  <p className="mt-2 text-zinc-500 font-medium">
                    User not found
                  </p>
                ) : (
                  filteredUsers.map((user, index) => (
                    <div key={index}>
                      <div className="flex h-12 rounded-lg items-center mt-2 w-64 mx-auto hover:bg-zinc-800">
                        <img
                          className="w-10 ml-2 h-10 rounded-full"
                          src={`http://localhost:3000/uploads/${user.profileimg}`}
                        />
                        <p
                          className="pl-2 text-zinc-300 font-medium"
                          key={user.id}
                        >
                          {user.username}
                        </p>
                        {user.friend ? (
                          <button className="w-14 h-8 ml-auto mr-2 rounded-md text-zinc-200 flex text-xl items-center justify-center bg-zinc-800 hover:opacity-90">
                            <FaUserFriends />
                          </button>
                        ) : user.invited ? (
                          <button
                            onClick={() =>
                              handleDeclineRequest(user, index, "search")
                            }
                            className="w-14 h-8 ml-auto mr-2 rounded-md text-zinc-800 flex text-xl items-center justify-center bg-red-500 hover:opacity-90"
                          >
                            <BsFillPersonXFill />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSendRequest(user, index)}
                            className="w-14 h-8 ml-auto mr-2 rounded-md text-zinc-800 flex text-xl items-center justify-center bg-zinc-100 hover:opacity-90"
                          >
                            <IoMdPersonAdd />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div className="border-b-2 border-zinc-700 w-64 mx-auto mt-2"></div>
              </div>
            )}
            <div className="border-b-[1.5px] border-zinc-700 w-64 mx-auto mt-10"></div>
            <div className="mt-2">
              <p className="text-left pl-8 text-zinc-500 font-medium">
                Friends
              </p>
              <div className="flex w-10/12 mx-auto mt-3 flex-col gap-2 ">
                {friends?.length > 0
                  ? friends?.map((friend, index) => (
                      <div
                        key={index}
                        onClick={() => handleFriendChat(friend, index)}
                        className={`flex text-lg text-zinc-200 ${
                          activeFriend === index ? "bg-zinc-800" : ""
                        } items-center gap-2 py-1 rounded-md px-2 cursor-pointer hover:bg-zinc-800`}
                      >
                        <img
                          src={`http://localhost:3000/uploads\\${friend?.profileimg}`}
                          className="w-10 h-10 border-0 rounded-full"
                        ></img>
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
                      </div>
                    ))
                  : ""}
              </div>
            </div>
          </div>

          {settings && (
            <div className="bg-zinc-700 absolute bottom-16 left-20 mr-2 mb-2 rounded-sm w-48 z-10 h16">
              <p
                className="font-medium py-2 cursor-pointer hover:bg-zinc-600"
                onClick={() => {
                  setComponent(<Settings />);
                  handleSettings();
                }}
              >
                Settings
              </p>
              <p
                className="font-medium py-2 cursor-pointer hover:bg-zinc-600"
                onClick={handleLogout}
              >
                Log out
              </p>
            </div>
          )}

          <div className="bg-[#141414] h-16 items-center flex justify-between w-full ">
            <div className="flex items-center ml-4">
              <img
                src={profileImg}
                className="w-10 h-10 border-0 rounded-full"
              ></img>
              <div className="flex items-center justify-center w-4 h-4 bg-zinc-900 mt-6 -ml-2 rounded-full">
                <div className={activeStatus}></div>
              </div>
              <p className="text-lg font-medium text-left pl-4">{username} </p>
            </div>

            <DiAptana
              onClick={handleSettings}
              className="text-2xl mr-4 cursor-pointer hover:opacity-80"
            />
          </div>
        </div>
        <Suspense fallback={renderLoader}>{component}</Suspense>
      </div>
    </div>
  );
}

export default Main;
