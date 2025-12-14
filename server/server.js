const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const bcrypt = require("bcrypt");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const { fileURLToPath } = require("url");
const { dirname } = require("path");
const { v4: uuid } = require("uuid");
const { error } = require("console");

const app = express();
const server = http.createServer(app);
app.use("/uploads", express.static("uploads"));

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3001"],
    methods: ["GET", "POST", "DELETE"],
    credentials: true,
  },
});

app.use(
  cors({
    origin: ["http://localhost:3001"],
    methods: ["GET", "POST", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    key: "userId",
    secret: "chat",
    resave: false,
    saveUninitialized: false,
    cookie: {
      expires: 1000 * 60 * 60,
    },
  })
);

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "chatapp",
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});

const upload = multer({ storage });

const auth = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    res.status(401).json({ error: "You are not authorized" });
  }
};

app.post("/register", async (req, res) => {
  const data = {
    username: req.body.username,
    password: req.body.password,
    confPassword: req.body.confPassword,
  };

  if (data.password !== data.confPassword) {
    res.status(401).json({ error: "Passwords doesn't match" });
  } else {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    data.password = hashedPassword;

    db.query(
      "SELECT * FROM users WHERE username = ?",
      [data.username],
      (err, result) => {
        if (err) {
          res.status(500).json({ error: "Error!" });
          console.log(er);
        }
        if (result.length > 0) {
          return res
            .status(400)
            .json({ error: "Account with this username already exists" });
        } else {
          db.query(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            [data.username, data.password],
            (err, results) => {
              if (err) {
                console.log(err);
                res.status(500).json({ error: "Erorr!" });
              } else {
                res.status(200).json({ message: "Registration successful!" });
              }
            }
          );
        }
      }
    );
  }
});

app.get("/login", auth, (req, res) => {
  if (req.session.user) {
    res.send({ LoggedIn: true, user: req.session.user });
  } else {
    res.send({ LoggedIn: false });
  }
});

app.post("/login", async (req, res) => {
  const data = {
    username: req.body.username,
    password: req.body.password,
  };

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [data.username],
    async (err, result) => {
      if (err) {
        console.log(err);
        res.status(500).json({ error: "Error!" });
      }
      if (result.length > 0) {
        const hash = result[0].password;
        const checkedPass = await bcrypt.compare(data.password, hash);
        if (checkedPass) {
          const userData = result.map(({ password, ...data }) => ({ ...data }));

          db.query(
            "UPDATE users SET userstatus = ? WHERE username = ?",
            ["online", data.username],
            (err, result) => {
              if (err) {
                res.status(500).json({ error: "Error" });
              } else {
                req.session.user = userData;
                res.status(200).json({ message: "Log in successful" });
              }
            }
          );
        } else {
          res.status(401).json({ message: "Invalid username or password" });
        }
      } else {
        res.status(401).json({ message: "Invalid username or password" });
      }
    }
  );
});

app.post("/logout", (req, res) => {
  console.log(req.session.user);
  db.query(
    "UPDATE users SET userstatus = ? WHERE id = ?",
    ["offline", req.session.user[0].id],
    (err, result) => {
      if (err) {
        res.status(500).json({ message: "Failed to log out!" });
      } else {
        req.session.destroy((err) => {
          if (err) {
            console.log(err);
            res.status(500).json({ message: "Failed to log out!" });
          } else {
            res.clearCookie("userId");
            res.status(200).json({ message: "Logged out successfully" });
          }
        });
      }
    }
  );
});

io.on("connection", (socket) => {
  console.log(`user connected: ${socket.id}`);

  socket.on("send_message", (data) => {
    console.log(data);

    db.query(
      "INSERT INTO general (senderid, sender, message, senderimg, date, day, time) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        data.msgId,
        data.sender,
        data.message,
        data.senderImg,
        data.senderDate,
        data.senderDay,
        data.newTime,
      ],
      (err, result) => {
        if (err) {
          console.log(err);
        }
      }
    );

    io.emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

app.get("/message", auth, (req, res) => {
  db.query("SELECT * FROM general", (err, result) => {
    if (err) {
      res.status(500).json({ message: "Error!" });
    } else {
      res.status(200).json(result);
    }
  });
});

app.get("/users", auth, (req, res) => {
  db.query("SELECT * FROM users", (err, result) => {
    if (err) {
      res.status(500).json({ error: "Error!" });
    }
    if (result.length > 0) {
      const fixedUsers = result.map(({ password, ...data }) => ({ ...data }));
      res.send({ result });
    }
  });
});

app.post("/api/upload", auth, upload.single("image"), (req, res) => {
  const userId = req.body.userId;
  const { filename } = req.file;

  db.query(
    "UPDATE users SET profileimg = ? WHERE id = ?",
    [filename, userId],
    (err, result) => {
      if (err) {
        console.log(err);
        res.status(500).json({ error: "Error!" });
      } else {
        res.status(200).json({
          message: "Successfully updated the image",
          imgFile: filename,
        });
      }
    }
  );
});

app.get("/api/user/:id", auth, (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM users WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: "Error!" });
    }
    if (result.length > 0) {
      const imgData = result[0].profileimg;
      const userStatus = result[0].statuspref;
      res.send({ imgData, userStatus });
    } else {
      res.status(401).json({ message: "Image not found!" });
    }
  });
});

app.get("/api/image/:filename", auth, (req, res) => {
  const { filename } = req.params;
  const filePath = `uploads/${filename}`;

  res.sendFile(filePath, { root: __dirname });
});

app.post("/newusername", auth, (req, res) => {
  const userId = req.body.userId;
  const newUsername = req.body.newUsername;
  const currentPass = req.body.currentPass;

  db.query(
    "SELECT * FROM users WHERE id = ?",
    [userId],
    async (err, result) => {
      if (err) {
        res.status(500).json({ error: "Error!" });
      }
      if (result.length > 0) {
        db.query(
          "SELECT * FROM users WHERE username = ?",
          [newUsername],
          async (err, resultuser) => {
            if (err) {
              res.status(500).json({ error: "Error!" });
            }
            if (resultuser.length > 0) {
              res
                .status(402)
                .json({ message: "This username is already taken" });
            } else {
              const hash = result[0].password;
              const checkedPass = await bcrypt.compare(currentPass, hash);
              if (checkedPass) {
                db.query(
                  "UPDATE users SET username = ? WHERE id = ?",
                  [newUsername, userId],
                  (err, results) => {
                    if (err) {
                      res.status(500).json({ error: "Error!" });
                    } else {
                      db.query(
                        "SELECT * FROM users WHERE id = ?",
                        [userId],
                        async (err, resultss) => {
                          req.session.user = resultss;
                          req.session.save((err) => {
                            if (err) {
                              res.status(500).json({ error: "Error!" });
                            } else {
                              res.status(200).json({
                                message: "Successfully changed username",
                              });
                            }
                          });
                        }
                      );
                    }
                  }
                );
              } else {
                res.status(400).json({ message: "Invalid password" });
              }
            }
          }
        );
      } else {
        res.status(401).json({ message: "Error" });
      }
    }
  );
});

app.post("/newpassword", auth, (req, res) => {
  const data = {
    userId: req.body.userId,
    currentPass: req.body.currentPass,
    newPassword: req.body.newPassword,
    newConfPassword: req.body.newConfPassword,
  };

  db.query(
    "SELECT * FROM users WHERE id = ?",
    [data.userId],
    async (err, result) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      }
      if (result.length > 0) {
        const hash = result[0].password;
        const checkedPass = await bcrypt.compare(data.currentPass, hash);

        if (checkedPass) {
          if (data.newPassword !== data.newConfPassword) {
            res.status(403).json({ message: "Passwords don't match" });
          } else {
            const hashedPassword = await bcrypt.hash(data.newPassword, 10);
            data.newPassword = hashedPassword;

            db.query(
              "UPDATE users SET password = ? WHERE id = ?",
              [data.newPassword, data.userId],
              (err, results) => {
                if (err) {
                  res.status(500).json({ error: "Error" });
                } else {
                  res
                    .status(200)
                    .json({ message: "Password changed successfully" });
                }
              }
            );
          }
        } else {
          res.status(402).json({ message: "Invalid password" });
        }
      } else {
        res.status(401).json({ message: "Error" });
      }
    }
  );
});

app.post("/userstatus", (req, res) => {
  const id = req.body.userId;
  const userstatus = req.body.userStatus;

  db.query(
    "UPDATE users SET userstatus = ? WHERE id = ?",
    [userstatus, id],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      } else {
        res.status(200).json({ message: "success" });
      }
    }
  );
});

app.post("/updatestatus", auth, (req, res) => {
  const id = req.body.userId;
  const statusPref = req.body.statusPref;

  db.query(
    "UPDATE users SET statuspref = ? WHERE id = ?",
    [statusPref, id],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      } else {
        res.status(200).json({ message: "successssss" });
      }
    }
  );
});

app.get("/requestusers/:id", auth, (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM users", (err, result) => {
    if (err) {
      res.status(500).json({ error: "Error!" });
    }
    if (result.length > 0) {
      const foundUsers = result;
      let finalUsers;
      db.query(
        "SELECT * FROM requests WHERE senderid = ?",
        [id],
        (err, results) => {
          if (err) {
            res.status(500).json({ error: "Error!" });
          } else {
            const requests = results;

            db.query(
              "SELECT * FROM friends WHERE user1 = ? OR user2 = ?",
              [id, id],
              (err, result) => {
                if (err) {
                  res.status(500).json({ error: err });
                } else {
                  const foundFriends = result;
                  if (requests.length > 0 || result.length > 0) {
                    const updatedUsers = foundUsers.map((result) => {
                      const user = result;
                      const foundResult = requests.find(
                        (request) => request.receiverid === user.id
                      );

                      const foundFriend = foundFriends.find(
                        (res) => res.user1 === user.id || res.user2 === user.id
                      );

                      if (foundFriend) {
                        user.friend = true;
                        user.invited = false;
                        return user;
                      } else {
                        if (foundResult?.receiverid === user.id) {
                          user.invited = true;
                          user.requestId = foundResult.id;
                          return user;
                        } else {
                          user.invited = false;
                          return user;
                        }
                      }
                    });
                    finalUsers = updatedUsers.map(({ password, ...data }) => ({
                      ...data,
                    }));
                    res.send({ finalUsers });
                  } else {
                    finalUsers = foundUsers.map(({ password, ...data }) => ({
                      ...data,
                    }));
                    res.send({ finalUsers });
                  }
                }
              }
            );
          }
        }
      );
    }
  });
});

app.post("/sendrequest", auth, (req, res) => {
  const data = {
    senderid: req.body.data.senderid,
    receiverid: req.body.data.receiverid,
  };

  db.query(
    "SELECT * FROM requests WHERE senderid = ? AND receiverid = ?",
    [data.senderid, data.receiverid],
    (err, result) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      } else {
        if (result.length > 0) {
          res.status(406).json({
            error: "You already sent friend request to this person",
          });
        } else {
          db.query(
            "INSERT INTO requests (senderid, receiverid) VALUES (?, ?)",
            [data.senderid, data.receiverid],
            (err, results) => {
              if (err) {
                res.status(500).json({ error: "Error" });
              } else {
                res.status(200).json({ message: "success" });
              }
            }
          );
        }
      }
    }
  );
});

app.get("/getrequests/:id", auth, (req, res) => {
  const { id } = req.params;
  db.query(
    "SELECT * FROM requests WHERE receiverid = ?",
    [id],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      } else {
        const foundRequests = results;
        db.query("SELECT * FROM users", (err, results) => {
          if (err) {
            res.status(500).json({ error: "Error" });
          } else {
            const foundUsers = [];
            foundRequests.forEach((request) => {
              const user = results.find(
                (result) => result.id === request.senderid
              );
              user.requestId = request.id;
              foundUsers.push(user);
            });
            const fixedUsers = foundUsers.map(({ password, ...data }) => ({
              ...data,
            }));
            res.status(200).json(fixedUsers);
          }
        });
      }
    }
  );
});

app.delete("/deleterequest/:id", auth, (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM requests WHERE id = ?", [id], (err, result) => {
    if (err) {
      res.status(500).json({ error: "Error" });
    } else {
      res.status(200).json({ message: "Success" });
    }
  });
});

app.post("/addfriend", auth, (req, res) => {
  const { user1, user2, requestId } = req.body.data;
  const genUuid = uuid();

  db.query(
    "SELECT * FROM friends WHERE user1 = ? AND user2 = ?",
    [user1, user2],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      }
      if (results.length > 0) {
        res
          .status(406)
          .json({ error: "You already accepted this friend request" });
      } else {
        db.query(
          "INSERT INTO friends (user1, user2, chatid) VALUES (?, ?, ?)",
          [user1, user2, genUuid],
          (err, result) => {
            if (err) {
              res.status(500).json({ error: "Error" });
            } else {
              db.query(
                "DELETE FROM requests WHERE id = ?",
                [requestId],
                (err, result) => {
                  if (err) {
                    res.status(500).json({ error: "error" });
                  } else {
                    db.query(
                      "DELETE FROM requests WHERE senderid = ? AND receiverid = ?",
                      [user1, user2],
                      (err, result) => {
                        if (err) {
                          res.status(500).json({ error: "error" });
                        } else {
                          db.query(
                            "SELECT * FROM users where id = ?",
                            [user2],
                            (err, result) => {
                              if (err) {
                                res.status(500).json({ error: "error" });
                              } else {
                                const userData = result;
                                userData.chatId = genUuid;
                                res.send(userData);
                              }
                            }
                          );
                        }
                      }
                    );
                  }
                }
              );
            }
          }
        );
      }
    }
  );
});

app.get("/getfriends/:id", auth, (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM friends WHERE user1 = ? OR user2 = ?",
    [id, id],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "error" });
      }
      if (results.length > 0) {
        const foundFriends = results;
        db.query(
          "SELECT * FROM users WHERE NOT id = ?",
          [id],
          (err, result) => {
            if (err) {
              res.status(500).json({ error: "error" });
            } else {
              const friends = result.filter((res) => {
                const foundFriend = foundFriends.find(
                  (found) => found.user1 === res.id || found.user2 === res.id
                );

                if (
                  foundFriend?.user1 === res.id ||
                  foundFriend?.user2 === res.id
                ) {
                  const user = res;
                  user.chatId = foundFriend.chatid;
                  return user;
                }
              });
              if (friends.length > 0) {
                res.send(friends.map(({ password, ...data }) => ({ ...data })));
              } else {
                res.status(404).json({ message: "Friends not found" });
              }
            }
          }
        );
      }
    }
  );
});

app.get("/getchat/:id", auth, async (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM friends WHERE chatid = ?", [id], (err, result) => {
    if (err) {
      res.status(500).json({ error: "error" });
    } else {
      console.log(result);
      if (result.length > 0) {
        // console.log(result);
        // console.log(req.session.user[0].id);
        // console.log(friend);
        if (result[0].user1 === req.session.user[0].id) {
          // console.log(userId);
          db.query(
            "SELECT * FROM users WHERE id = ?",
            [result[0].user2],
            (err, results) => {
              if (err) {
                res.status(500).json({ error: "Error" });
              } else {
                const data = results.map(({ password, ...data }) => ({
                  ...data,
                }));
                console.log(data);
                res.send(data);
              }
            }
          );
        } else {
          db.query(
            "SELECT * FROM users WHERE id = ?",
            [result[0].user1],
            (err, results) => {
              if (err) {
                res.status(500).json({ error: "Error" });
              } else {
                const data = results.map(({ password, ...data }) => ({
                  ...data,
                }));
                res.send(data);
              }
            }
          );
        }
      } else {
        res.status(404).json({ error: "friend not found" });
      }
    }
  });
});

io.on("connection", (socket) => {
  socket.on("send_friend_message", (data) => {
    db.query(
      "INSERT INTO friendmessages (chatid, sender, message) VALUES (?, ?, ?)",
      [data.chatId, data.sender, data.message],
      (err, result) => {
        if (err) {
          res.status(500).json({ error: "Error" });
        }
      }
    );

    db.query(
      "SELECT * from users WHERE id = ?",
      [data.sender],
      (err, result) => {
        if (err) {
          res.status(500).json({ error: "error" });
        } else {
          const updatedData = data;
          updatedData.user = result;
          io.emit("receive_friend_messages", updatedData);
        }
      }
    );
    // io.emit("receive_friend_messages", data);
  });
});

app.get("/getfriendmessages/:id", auth, (req, res) => {
  const { id } = req.params;
  db.query(
    "SELECT * FROM friendmessages WHERE chatid = ?",
    [id],
    (err, results) => {
      if (err) {
        res.status(500).json({ error: "Error" });
      }
      if (results.length > 0) {
        const messages = results;
        db.query("SELECT * FROM users", (err, results) => {
          if (err) {
            res.status(500).json({ error: "Error" });
          }
          if (results.length > 0) {
            const foundMessages = messages.filter((res) => {
              const msg = res;
              const foundUser = results.find((user) => user.id === msg.sender);

              console.log(foundUser);

              if (msg.sender === foundUser?.id) {
                msg.user = [
                  {
                    id: foundUser.id,
                    username: foundUser.username,
                    profileimg: foundUser.profileimg,
                  },
                ];

                return msg;
              }
            });

            res.send(foundMessages);
          }
        });
      }
    }
  );
});

app.delete("/unfriend/:id", auth, (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM friends WHERE chatid = ?", [id], (err, result) => {
    if (err) {
      res.status(500).json({ error: "Error" });
    } else {
      db.query(
        "DELETE from friendmessages WHERE chatid = ?",
        [id],
        (err, result) => {
          if (err) {
            err.status(500).json({ error: "Error" });
          } else {
            res
              .status(200)
              .json({ message: "User was successfully removed from friends" });
          }
        }
      );
    }
  });
});

server.listen(3000, () => {
  console.log("Mysql connected");
});
