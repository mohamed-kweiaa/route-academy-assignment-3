//? part 2 (Crud Using Express):

const fs = require('fs');
const express = require('express');
const app = express();
const port = 3000;






app.use(express.json())

//! Custom Middlewares.
const readUsers = async (req, res, next) => {
  const data = await fs.promises.readFile('users.json', 'utf-8');
  const users = JSON.parse(data);
  req.users = users;
  next();
};

//! Q1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before).
app.post("/user", readUsers, async (req, res ,next) => {

  //? Reading the users from the JSON file
  const users = req.users
  const {name , age , email} = req.body;
  
  //? Check if the email already exists
  const existingUser = users.find(user => user.email === email);
  if (existingUser) {
    return res.status(409).json({message : "Email Already Exists"})
  }

  //? Generate a new ID
  const newId = (!users.length) ? 1 : users[users.length - 1].id + 1;

  //? Adding the user
  users.push({id: newId, name , age , email});
  await fs.promises.writeFile('users.json', JSON.stringify(users));
  return res.status(201).json({message : "user added successfully"});

})

//! Q2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params.
app.patch("/user/:userId" , readUsers, async (req, res, next) => {
  
  //? Reading the users from the JSON file
  const users = req.users
  const {name , age , email} = req.body;

  //? Check if the User exists
  const {userId} = req.params
  const userIndex = users.findIndex(user => user.id === Number(userId));
  if (userIndex === -1) {
    return res.status(404).json({message : "User Not Found"})
  }
  //? Updating the user
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (age !== undefined) updates.age = age;
  if (email !== undefined) updates.email = email;

  users[userIndex] = { ...users[userIndex], ...updates };
  await fs.promises.writeFile('users.json', JSON.stringify(users));
  return res.status(200).json({message : "user Updated successfully" , params : req.params});
})

//! Q3. Create an API that deletes a User by ID. The user id should be retrieved from either the request body or optional params. (1 Grade)
//? Note: Remember to delete the user from the file

app.delete("/user{/:userId}" , readUsers, async (req, res, next) => {
  const users = req.users;

  //? Getting the id from the params or the body
  const userId = req.params.userId || req.body?.id;

  //? Check if the User exists
  const userIndex = users.findIndex(user => user.id === Number(userId));
  if (userIndex === -1) {
    return res.status(404).json({message : "User Not Found"})
  }

  //? Deleting the user
  users.splice(userIndex, 1);
  await fs.promises.writeFile('users.json', JSON.stringify(users));
  return res.status(200).json({message : "user deleted successfully" , id : userId});
})

//! Q4. Create an API that gets a user by their name. The name will be provided as a query parameter. (1 Grade)
//? URL: GET /user/getByName

app.get("/user/getByName" , readUsers, async (req, res, next) => {
  const users = req.users;

  //? Getting the name from the query
  const {name} = req.query;

  //? Check if the name is provided
  if (!name) {
    return res.status(400).json({message : "Name query parameter is required"})
  }

  //? Check if the User exists
  const user = users.find(user => user.name.toLowerCase() === name.toLowerCase());
  if (!user) {
    return res.status(404).json({message : "User name not found"})
  }

  //? Returning the user
  return res.status(200).json({message : "User Found" , user});
})

//! Q5. Create an API that gets all users from the JSON file. (0.5 Grade)
//? URL: GET /user

app.get("/user" , readUsers, async (req, res, next) => {
  const users = req.users;

  //? Returning the users
  return res.status(200).json({message : "Users Found" , users});
})


//! Q6. Create an API that filters users by minimum age. (1 Grade)
//? URL: GET /user/filter

app.get("/user/filter" , readUsers, async (req, res, next) => {
  const users = req.users;

  //? Getting the minAge from the query
  const {minAge} = req.query;

  //? Check if the minAge is provided
  if (!minAge) {
    return res.status(400).json({message : "minAge query parameter is required"})
  }

  //? Filtering the users
  const filteredUsers = users.filter(user => user.age >= Number(minAge));

  //? Check if no users found
  if (!filteredUsers.length) {
    return res.status(404).json({message : "No Users Found"})
  }

  //? Returning the filtered users
  return res.status(200).json({message : "Users Found" , users : filteredUsers});
})

//! Q7. Create an API that gets User by ID. (0.5 Grade)
//? URL: GET /user/:id

app.get("/user/:id" , readUsers, async (req, res, next) => {
  const users = req.users;

  //? Getting the id from the params
  const {id} = req.params;

  //? Check if the User exists
  const user = users.find(user => user.id === Number(id));
  if (!user) {
    return res.status(404).json({message : "User Not Found"})
  }

  //? Returning the user
  return res.status(200).json({message : "User Found" , user});
})


app.get('/', (req, res, next) => {
  res.send('Hello World!');
});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});



//? ************************************************************************************/
//? part 1 (Internals):

//! 1. What is the Node.js Event Loop? (0.5 Grade)

    //* Event Loop :
      // the Event Loop is the mechanism that lets Node.js perform non-blocking asynchronous operations
      // even though JavaScript runs on a single thread.
      // it keeps running as long as there is work to do (pending timers , pending async operations , active handlers).
      // when an async operation finishes , its callback waits in a queue ,
      // and once the Call Stack is empty the Event Loop pushes that callback onto the Call Stack to be executed.
      // it works in repeated cycles called phases (Timers >> Pending callbacks >> Poll >> Check >> Close callbacks).

//*-------------------------------------------------------------------------- */

//! 2. What is Libuv and What Role Does It Play in Node.js? (0.5 Grade)

    //* Libuv :
      // Libuv is an open source C library originally written for Node.js.
      // it is what gives Node.js its most powerful features :
      // Libuv >> provides the Event Loop.
      // Libuv >> provides the Thread Pool for the operations the OS can't do asynchronously.
      // Libuv >> handles asynchronous I/O like (file system , DNS , networking , streams).
      // so Node.js itself (V8 + JS) doesn't implement the event loop , it gets it from Libuv.

//*-------------------------------------------------------------------------- */

//! 3. How Does Node.js Handle Asynchronous Operations Under the Hood? (0.5 Grade)

    //* Under the hood :
      // JavaScript (V8) itself is single-threaded and synchronous.
      // when we call an async operation (like fs.readFile or setTimeout) :
      // step 1 >> the main thread registers the operation with a callback and moves on (it doesn't wait).
      // step 2 >> the actual work is offloaded , some operations go to the OS (networking , timers) ,
      //            and the heavy ones (fs , crypto , zlib) go to the Libuv Thread Pool.
      // step 3 >> when the work is done , the callback is placed in the Event Queue.
      // step 4 >> the Event Loop takes that callback and pushes it onto the Call Stack
      //            only when the Call Stack is empty.
      // that's how Node.js never blocks on one single operation.

//*-------------------------------------------------------------------------- */

//! 4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? (0.5 Grade)

    //* Call Stack :
      // the Call Stack is a data structure (LIFO) that tracks the currently executing functions.
      // every function call gets pushed , and popped when it returns.
      // it executes one thing at a time (this is the synchronous part).

    //* Event Queue :
      // the Event Queue is a data structure (FIFO) that holds the callbacks of the completed async operations.
      // callbacks stay here waiting until the Event Loop moves them.

    //* Event Loop :
      // the Event Loop is the bridge between them.
      // it continuously checks : is the Call Stack empty ? >> if yes ,
      // it takes the next callback from the Event Queue and pushes it onto the Call Stack.

    //* Example:
      //  console.log("1");
      //  setTimeout(() => console.log("2"), 0);
      //  console.log("3");
      //  // output >> 1 , 3 , 2
      //  // because setTimeout's callback waits in the queue until the stack is empty.

//*-------------------------------------------------------------------------- */

//! 5. What is the Node.js Thread Pool and How to Set the Thread Pool Size? (0.5 Grade)

    //* Thread Pool :
      // the Thread Pool is a pool of worker threads provided by Libuv.
      // default size >> 4 threads.
      // it is used for the operations that can't be done asynchronously by the OS , like :
      // fs (file system operations) , crypto (hashing , pbkdf2) , zlib (compression) , dns.lookup.

    //* Setting the size :
      //  process.env.UV_THREADPOOL_SIZE = 8;
      //  // it must be set before the thread pool is used (before requiring/using the modules).

//*-------------------------------------------------------------------------- */

//! 6. How Does Node.js Handle Blocking and Non-Blocking Code Execution? (0.5 Grade)

    //* Blocking code :
      // blocking >> the whole thread waits until the operation finishes , nothing else can run.
      //  Example: const data = fs.readFileSync("file.txt" , "utf-8"); // everything freezes here
      // also heavy synchronous loops (like a huge while loop) are blocking.

    //* Non-blocking code :
      // non-blocking >> the main thread registers the operation and moves on ,
      // the callback / promise runs later when the work is done.
      //  Example: fs.readFile("file.txt" , "utf-8" , (err , data) => {}); // thread is free
      // this is why Node.js can handle many requests at the same time on a single thread.

    //* The point :
      // Node.js is single-threaded >> so any blocking operation blocks EVERYTHING ,
      // and that's why we always prefer the asynchronous (non-blocking) versions of the modules.

//*-------------------------------------------------------------------------- */

