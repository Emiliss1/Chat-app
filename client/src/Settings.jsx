import axios from "axios";
import React from "react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Settings() {
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState();
  const [profileImg, setProfileImg] = useState("");
  const [updImg, setUpdImg] = useState(null);
  const [profileSettings, setProfileSettings] = useState(false);
  const [usernameSettings, setUsernameSettings] = useState(false);
  const [passwordSettings, setPasswordSettings] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [currentPass, setCurrentPass] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [userErrorMsg, setUserErrorMsg] = useState("");
  const [labelStyle, setLabelStyle] = useState(
    "text-left font-medium text-zinc-400"
  );
  const [labelPassStyle, setLabelPassStyle] = useState(
    "text-left font-medium text-zinc-400"
  );
  const [labelNewPassStyle, setLabelNewPassStyle] = useState(
    "text-left font-medium text-zinc-400"
  );
  const [passErrorMsg, setPassErrorMsg] = useState("");
  const [newPassErrorMsg, setNewPassErrorMsg] = useState("");
  const [labelUserStyle, setLabelUserStyle] = useState(
    "text-left font-medium text-zinc-400"
  );
  const [newPassword, setNewPassword] = useState("");
  const [newConfPassword, setNewConfPassword] = useState("");
  const [activeStatus, setActiveStatus] = useState("");
  const [statusPref, setStatusPref] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:3000/login").then((response) => {
      if (response.data.LoggedIn === true) {
        setUsername(response.data.user[0].username);
        setUserId(response.data.user[0].id);
      } else {
        navigate("/");
      }
    });
  }, []);

  useEffect(() => {
    if (userId) {
      axios
        .get(`http://localhost:3000/api/user/${userId}`)
        .then((response) => {
          setProfileImg(
            `http://localhost:3000/uploads/${response.data.imgData}`
          );
          console.log("gausas", response);
          if (response.data.userStatus === "online") {
            setActiveStatus("w-4 h-4 bg-green-600 rounded-full  relative z-20");
          } else if (response.data.userStatus === "offline") {
            setActiveStatus(
              "w-4 h-4 bg-transparent rounded-full border-4 border-neutral-500 relative z-20"
            );
          } else {
            setActiveStatus("w-4 h-4 bg-red-600 rounded-full  relative z-20");
          }
        })
        .catch((error) => {
          console.error("Error fetching profile image:", error);
          if (error.status === 401) {
            navigate("/");
          }
        });
    }
  }, [userId]);

  const handleProfileSett = () => {
    setProfileSettings(!profileSettings);
  };

  const handleUpdateImg = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("image", updImg);
    formData.append("userId", userId);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/upload",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response) {
        console.log(response);
        window.location.reload();
      }
    } catch (error) {
      console.log(error);
      if (error.status === 401) {
        navigate("/");
      }
    }
  };

  const handleUsernameSett = () => {
    setUsernameSettings(!usernameSettings);
  };

  const handlePasswordSett = () => {
    setPasswordSettings(!passwordSettings);
  };

  const handleChangeUser = async (e) => {
    e.preventDefault();

    if (newUsername.trim() === "") return;

    try {
      const response = await axios.post("http://localhost:3000/newusername", {
        userId,
        newUsername,
        currentPass,
      });

      if (response.status === 200) {
        window.location.reload();
      }
    } catch (error) {
      if (error.status === 401) {
        navigate("/");
      }
      if (error.status === 400) {
        setErrorMsg("- Invalid password");
        setLabelStyle("text-left font-medium text-red-400");
        setCurrentPass("");
      } else if (error.status === 402) {
        setUserErrorMsg("- This username is already taken");
        setLabelUserStyle("text-left font-medium text-red-400");
      }
    }
  };

  const handleChangePass = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:3000/newpassword", {
        userId,
        currentPass,
        newPassword,
        newConfPassword,
      });
      if (response.status === 200) {
        setPasswordSettings(!passwordSettings);
      }
    } catch (error) {
      if (error.status === 401) {
        navigate("/");
      }
      if (error.status === 402) {
        setPassErrorMsg("- Invalid password");
        setLabelPassStyle("text-left font-medium text-red-400");
      } else if (error.status === 403) {
        setNewPassErrorMsg("- Passwords don't match");
        setLabelNewPassStyle("text-left font-medium text-red-400");
      }
    }
  };

  const handleUserStatus = async (e) => {
    e.preventDefault();
    try {
      console.log(statusPref);
      const response = await axios.post("http://localhost:3000/updatestatus", {
        userId,
        statusPref,
      });
      if (response.status === 200) {
        if (statusPref === "online") {
          setActiveStatus("w-4 h-4 bg-green-600 rounded-full  relative z-20");
        } else if (statusPref === "offline") {
          setActiveStatus(
            "w-4 h-4 bg-transparent rounded-full border-4 border-neutral-500 relative z-20"
          );
        } else {
          setActiveStatus("w-4 h-4 bg-red-600 rounded-full  relative z-20");
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className=" mx-auto">
      <div className="bg-zinc-800 w-full mx-auto h-screen relative overflow-x-hidden">
        <div className="w-[600px] xl:w-[1100px]">
          <div className="mx-auto mt-12 pl-4 text-left">
            <h1 className="text-2xl font-medium">Settings</h1>
          </div>
          <div className="bg-zinc-900 mt-8 rounded-lg mb-4 h-max pb-8">
            <div className="h-32 bg-zinc-700 rounded-t-lg"></div>
            <div className="flex">
              <div className="h-28 w-28  z-0 relative rounded-full ml-8 -mt-8">
                <img
                  src={profileImg}
                  className="h-24 w-28 border-[6px] border-zinc-900 rounded-full"
                  alt=""
                />
                <div className="flex items-center justify-center w-6 h-6 bg-zinc-900 -mt-6 rounded-full ml-[72px] relative z-20">
                  <div className={activeStatus}></div>
                </div>
              </div>
              <div className="text-left text-xl flex justify-between w-full mt-4 ml-4 font-medium">
                <p className="">{username}</p>
                <button
                  className="bg-white text-black h-10 w-40 text-base hover:opacity-90 border-0 rounded-lg mr-8"
                  onClick={handleProfileSett}
                >
                  Update profile
                </button>
              </div>
            </div>
            {profileSettings && (
              <div className="bg-zinc-800 w-[500px] h-max border-0  rounded-lg xl:w-[1000px] pb-4 mb-6 mx-auto">
                <p className="font-medium text-left pl-8 pt-8 h-4 opacity-80">
                  Profile picture
                </p>
                <div className="flex mt-8">
                  <form onSubmit={handleUpdateImg} className="flex">
                    <input
                      type="file"
                      className="h-10 bg-zinc-900 border-0 rounded-lg ml-8 w-3/5 lg:w-96 file:h-10 file:border-0 file:rounded-lg file:rounded-r-none file:bg-white file:font-medium file:cursor-pointer file:hover:opacity-90 file:w-28"
                      onChange={(e) => {
                        setUpdImg(e.target.files[0]);
                      }}
                    />
                    <button className="bg-white h-10 text-black w-36 border-0 rounded-lg ml-4 font-medium hover:opacity-90">
                      Update
                    </button>
                  </form>
                </div>
                <p className="font-medium text-left pl-8 pt-8 h-4 opacity-80">
                  Availability status
                </p>
                <form onSubmit={handleUserStatus}>
                  <button
                    className="flex mt-10 ml-8 rounded-md cursor-pointer items-center h-8 hover:bg-neutral-700 w-40"
                    type="submit"
                    onClick={() => {
                      setStatusPref("online");
                    }}
                  >
                    <div className="ml-4 flex items-center">
                      <div className="w-3 h-3 bg-green-600 rounded-full relative z-10"></div>
                      <p className="pl-3 font-medium opacity-90">Online</p>
                    </div>
                  </button>
                  <button
                    className="flex mt-4 ml-8 rounded-md cursor-pointer items-center h-8 hover:bg-neutral-700 w-40"
                    type="submit"
                    onClick={() => {
                      setStatusPref("disturb");
                    }}
                  >
                    <div className="ml-4 flex items-center">
                      <div className="w-3 h-3 bg-red-600 rounded-full relative z-10"></div>
                      <p className="pl-3 font-medium opacity-90">
                        Do not disturb
                      </p>
                    </div>
                  </button>
                  <button
                    className="flex mt-4 ml-8 rounded-md cursor-pointer items-center h-8 hover:bg-neutral-700 w-40"
                    type="submit"
                    onClick={() => {
                      setStatusPref("offline");
                    }}
                  >
                    <div className="ml-4 flex items-center">
                      <div className="w-3 h-3 bg-transparent border border-[3px] border-neutral-500 rounded-full relative z-10"></div>
                      <p className="pl-3 font-medium opacity-90">Offline</p>
                    </div>
                  </button>
                </form>
              </div>
            )}
            <h1 className="text-left ml-12 font-medium text-xl pb-4 pl-1">
              User settings
            </h1>
            <div className="xl:w-[1000px] w-[500px] h-48 bg-zinc-800 mx-auto border-0 rounded-lg">
              <div className="flex justify-between pt-8 items-center">
                <div className="flex flex-col justify-center">
                  <p className="text-left pl-8 font-medium opacity-80">
                    Username
                  </p>
                  <p className="text-left pl-8">{username}</p>
                </div>
                <button
                  className="w-28 mr-8 h-9 border-0 rounded-sm font-medium bg-zinc-600 hover:bg-zinc-500"
                  onClick={handleUsernameSett}
                >
                  Change
                </button>
              </div>
              <div className="flex justify-between pt-8 items-center">
                <div className="flex flex-col justify-center">
                  <p className="text-left pl-8 font-medium opacity-80">
                    Password
                  </p>
                  <p className="text-left pl-8">********</p>
                </div>
                <button
                  className="w-28 mr-8 h-9 border-0 rounded-sm font-medium bg-zinc-600 hover:bg-zinc-500"
                  onClick={handlePasswordSett}
                >
                  Change
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {usernameSettings && (
        <div className="absolute z-20 bg-opacity-50 bg-black w-screen  h-screen inset-0 mx-auto flex items-center">
          <div className="w-[450px] h-96 bg-zinc-800 border-0 rounded-sm  mx-auto">
            <h1 className="text-2xl pt-6 font-medium">Change username</h1>
            <p className="pt-2 text-zinc-400 font-medium">
              Type your new username and current password
            </p>
            <form
              onSubmit={handleChangeUser}
              className="flex flex-col mt-6 items-center"
            >
              <div className="w-4/5 flex flex-col">
                <label className={labelUserStyle}>
                  Username <span className="text-red-400">{userErrorMsg}</span>
                </label>
                <input
                  defaultValue={username}
                  minLength={4}
                  maxLength={20}
                  className="w-full pl-2 bg-zinc-900 text-zinc-300 h-10 border-0 rounded-sm mt-2"
                  onChange={(e) => {
                    setNewUsername(e.target.value);
                  }}
                />
              </div>
              <div className="w-4/5 flex mt-4 flex-col">
                <label className={labelStyle}>
                  Current password{" "}
                  <span className="text-red-400">{errorMsg}</span>{" "}
                </label>
                <input
                  type="password"
                  required
                  className="w-full pl-2 bg-zinc-900 text-zinc-300 h-10 border-0 rounded-sm mt-2"
                  onChange={(e) => {
                    setCurrentPass(e.target.value);
                  }}
                />
              </div>
              <div className="bg-zinc-900 w-full flex items-center h-20 mt-8">
                <button
                  className="ml-auto -mr-56 text-zinc-400 font-medium  border-0 rounded-sm hover:text-zinc-300 hover:underline"
                  onClick={handleUsernameSett}
                >
                  Cancel
                </button>
                <button className="bg-white text-black ml-auto mr-6 w-28 font-medium h-10 border-0 rounded-sm hover:opacity-90">
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {passwordSettings && (
        <div className="absolute z-20 bg-opacity-50 bg-black w-screen  h-screen inset-0 mx-auto flex items-center">
          <div className="w-[450px] h-[472px] bg-zinc-800 border-0 rounded-sm  mx-auto">
            <h1 className="text-2xl pt-6 font-medium">Change password</h1>
            <p className="pt-2 text-zinc-400 font-medium">
              Type your current password and a new password
            </p>
            <form
              onSubmit={handleChangePass}
              className="flex flex-col mt-6 items-center"
            >
              <div className="w-4/5 flex flex-col">
                <label className={labelPassStyle}>
                  Current password{" "}
                  <span className="text-red-400">{passErrorMsg}</span>{" "}
                </label>
                <input
                  type="password"
                  required
                  className="w-full pl-2 bg-zinc-900 text-zinc-300 h-10 border-0 rounded-sm mt-2"
                  onChange={(e) => {
                    setCurrentPass(e.target.value);
                  }}
                />
              </div>
              <div className="w-4/5 flex mt-4 flex-col">
                <label className="text-left font-medium text-zinc-400">
                  New password
                </label>
                <input
                  type="password"
                  minLength={6}
                  maxLength={30}
                  required
                  className="w-full pl-2 bg-zinc-900 text-zinc-300 h-10 border-0 rounded-sm mt-2"
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                  }}
                />
              </div>
              <div className="w-4/5 flex mt-4 flex-col">
                <label className={labelNewPassStyle}>
                  Confirm new password{" "}
                  <span className="text-red-400">{newPassErrorMsg}</span>{" "}
                </label>
                <input
                  type="password"
                  minLength={6}
                  maxLength={30}
                  required
                  className="w-full pl-2 bg-zinc-900 text-zinc-300 h-10 border-0 rounded-sm mt-2"
                  onChange={(e) => {
                    setNewConfPassword(e.target.value);
                  }}
                />
              </div>
              <div className="bg-zinc-900 w-full flex items-center h-20 mt-8">
                <button
                  className="ml-auto -mr-56 text-zinc-400 font-medium  border-0 rounded-sm hover:text-zinc-300 hover:underline"
                  onClick={handlePasswordSett}
                >
                  Cancel
                </button>
                <button className="bg-white text-black ml-auto mr-6 w-28 font-medium h-10 border-0 rounded-sm hover:opacity-90">
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
