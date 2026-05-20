const express = require("express");
const mongoose = require("mongoose");
const server = express();

const port = 5000;

mongoose.connect("mongodb://admin:admin123@ac-4hfb81s-shard-00-00.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-01.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-02.knipynl.mongodb.net:27017/Final?ssl=true&replicaSet=atlas-o5zbe9-shard-0&authSource=admin&appName=SD2-MANIO");

//mongodb://admin:<db_password>@ac-4hfb81s-shard-00-00.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-01.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-02.knipynl.mongodb.net:27017/?ssl=true&replicaSet=atlas-o5zbe9-shard-0&authSource=admin&appName=SD2-MANIO

let db = mongoose.connection;

// Check if connection has error
db.on("error", () => console.error.bind(console, "Cannot connect to MongoDB."));

// Check if connection is okay
db.once("open", () => console.log("MongoDB Atlas Connection Success!"));

// ==================== SCHEMAS ====================

// User Schema
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    role: {
        type: String,
        default: "staff"
    }
});

// Jeep Unit Schema
const jeepSchema = new mongoose.Schema({
    unitNumber: String,
    driverName: String,
    operator: String,
    route: String,
    status: {
        type: String,
        default: "active"
    }
});

// Boundary Log Schema
const boundarySchema = new mongoose.Schema({
    unitNumber: String,
    driverName: String,
    amount: Number,
    authorizePerson: String,
    jeepNumber: String,
    description: String,
    date: String
});

// Expense Inventory Schema
const expenseSchema = new mongoose.Schema({
    authorizePerson: String,
    amount: Number,
    jeepNumber: String,
    description: String,
    date: String
});

// Spare Parts Schema
const partsSchema = new mongoose.Schema({
    partName: String,
    stock: Number,
    price: Number
});

// ==================== MODELS ====================

const User = mongoose.model("User", userSchema);
const Jeep = mongoose.model("Jeep", jeepSchema);
const Boundary = mongoose.model("Boundary", boundarySchema);
const Expense = mongoose.model("Expense", expenseSchema);
const Parts = mongoose.model("Parts", partsSchema);

// ==================== MIDDLEWARES ====================

server.use(express.json());
server.use(express.urlencoded({extended: true}));

// ==================== HOME ====================

server.get("/home", (req, res) => {
    res.send("Welcome to SD2-MANIO Boundary Accounting API!");
});

// ==================== AUTHENTICATION ====================

// Register
server.post("/users/register", (req, res) => {

    User.findOne({username: req.body.username}).then((result, err) => {

        if(result != null && result.username == req.body.username){

            res.send("Duplicate user found!");

        }else{

            let newUser = new User({
                username: req.body.username,
                password: req.body.password
            });

            newUser.save().then((savedUser, saveErr) => {

                if(saveErr){

                    res.send("Error in registering user.");

                }else{

                    res.status(201).send({
                        code: 201,
                        message: "User registered successfully!",
                        data: savedUser
                    });

                }

            })

        }

    })

});

// Login
server.post("/users/login", (req, res) => {

    User.findOne({
        username: req.body.username,
        password: req.body.password
    }).then((result, err) => {

        if(result != null){

            res.status(200).send({
                code: 200,
                message: "Login successful!",
                data: result
            });

        }else{

            res.status(401).send({
                code: 401,
                message: "Invalid username or password."
            });

        }

    })

});

// ==================== JEEP UNITS ====================

// Add Unit
server.post("/jeeps/add", (req, res) => {

    let newJeep = new Jeep({
        unitNumber: req.body.unitNumber,
        driverName: req.body.driverName,
        operator: req.body.operator,
        route: req.body.route
    });

    newJeep.save().then((savedJeep, err) => {

        if(err){

            res.send("Error in adding jeep unit.");

        }else{

            res.status(201).send({
                code: 201,
                message: "Jeep unit added successfully!",
                data: savedJeep
            });

        }

    })

});

// Get Units
server.get("/jeeps/get", (req, res) => {

    Jeep.find({}).then((result, err) => {

        if(err){

            res.send("Error in retrieving jeep units.");

        }else{

            res.status(200).send({
                code: 200,
                data: result
            });

        }

    })

});

// Get Active Jeeps
server.get("/jeeps/all/active", (req, res) => {
    Jeep.find({status: "active"}).then((result, err) => {
        if(err){
            res.send("There is an error fetching all active jeeps.");
        }else{
            res.status(200).send({
                code: 200,
                message: "Here are all active jeeps.",
                count: result.length,
                data: result
            });
        }
    })
})

// Get Inactive Jeeps
server.get("/jeeps/all/inactive", (req, res) => {
    Jeep.find({status: "inActive"}).then((result, err) => {
        if(err){
            res.send("There is an error fetching all inactive jeeps.");
        }else{
            res.status(200).send({
                code: 200,
                message: "Here are all inactive jeeps.",
                count: result.length,
                data: result
            });
        }
    })
})

// Update Unit
server.put("/jeeps/update/:id", (req, res) => {

    Jeep.findByIdAndUpdate(req.params.id, {
        driverName: req.body.driverName,
        operator: req.body.operator,
        route: req.body.route,
        status: req.body.status
    }, {new: true}).then((updatedJeep, err) => {

        if(err){

            res.send("Error in updating jeep.");

        }else{

            res.status(200).send({
                code: 200,
                message: "Jeep updated successfully!",
                data: updatedJeep
            });

        }

    })

});

// Toggle Active Status
server.patch("/jeep/active/:jeepId", (req, res) => {
    Jeep.findOne({_id: req.params.jeepId}).then((result, err) => {
        if(result == null){
            res.send("Jeep not found. Cannot update active status!");
        }else{
            if(result.status == "active"){
                result.status = "inActive";
            }else{
                result.status = "active";
            }

            result.save().then((updatedJeep, updateErr) => {
                if(updateErr){
                    res.send("There is an error updating jeep active status.");
                }else{
                    res.status(200).send({
                        code: 200,
                        message: "Jeep active status is now updated!",
                        status: updatedJeep.status,
                        data: updatedJeep
                    });
                }
            })
        }
    })
})

// Delete Unit
server.delete("/jeeps/delete/:jeepsId", (req, res) => {
    Jeep.deleteOne({ _id: req.params.jeepsId }).then((result) => {
        res.status(200).send({
            code: 200,
            message: "Jeep is now deleted!",
            data: result
        });
    }).catch((err) => {
        res.status(500).send({
            code: 500,
            message: "There is an error deleting the jeep.",
            error: err.message || "Internal Server Error"
        });
    });
});
// ==================== BOUNDARY LOGS ====================

// Add Boundary
server.post("/boundaries/add", (req, res) => {

    let newBoundary = new Boundary({
        unitNumber: req.body.unitNumber,
        driverName: req.body.driverName,
        amount: req.body.amount
    });

    newBoundary.save().then((savedBoundary, err) => {

        if(err){

            res.send("Error in saving boundary log.");

        }else{

            res.status(201).send({
                code: 201,
                message: "Boundary log added!",
                data: savedBoundary
            });

        }

    })

});

// Add Expense Inventory
server.post("/boundaries/expenses", (req, res) => {

    let newExpense = new Expense({
        authorizePerson: req.body.authorizePerson,
        amount: req.body.amount,
        jeepNumber: req.body.jeepNumber,
        description: req.body.description,
        date: req.body.date
    });

    newExpense.save()
    .then((savedExpense) => {

        res.status(201).send({
            code: 201,
            message: "Expense inventory entry is now added!",
            data: savedExpense
        });

    })
    .catch((err) => {

        res.status(500).send({
            code: 500,
            message: "There is an error saving the expense.",
            error: err.message
        });

    });

});

// Get Logs
server.get("/boundaries/get", (req, res) => {

    Boundary.find({}).then((result, err) => {

        if(err){

            res.send("Error retrieving logs.");

        }else{

            res.status(200).send({
                code: 200,
                data: result
            });

        }

    })

});

// Update Logs
server.put("/boundaries/update/:id", (req, res) => {

    Boundary.findByIdAndUpdate(req.params.id, {
        amount: req.body.amount
    }, {new: true}).then((updatedLog, err) => {

        if(err){

            res.send("Error updating log.");

        }else{

            res.status(200).send({
                code: 200,
                message: "Boundary log updated!",
                data: updatedLog
            });

        }

    })

});

// Error route
server.get("/boundaries/Error", (req, res) => {

    res.status(500).send({
        code: 500,
        message: "An error has occurred.",
        error: "Internal Server Error"
    });

});

// ==================== REPORTS ====================

// Income Summary
server.get("/reports/income", async (req, res) => {

    Boundary.find({}).then((result, err) => {

        if(err){

            res.send("Error generating income summary.");

        }else{

            let totalIncome = 0;

            result.forEach(boundary => {
                totalIncome += boundary.amount;
            });

            res.status(200).send({
                code: 200,
                totalIncome: totalIncome
            });

        }

    })

});
// Operator Income Summary
server.get("/reports/operatorIncome", async (req, res) => {

    try {

        const boundaries = await Boundary.find({});
        const expenses = await Expense.find({});

        let totalIncome = 0;
        let totalExpenses = 0;

        boundaries.forEach(boundary => {
            totalIncome += Number(boundary.amount);
        });

        expenses.forEach(expense => {
            totalExpenses += Number(expense.amount);
        });

        res.status(200).send({
            code: 200,
            operatorIncome: totalIncome - totalExpenses
        });

    } catch (err) {

        res.status(500).send({
            code: 500,
            message: "Error generating operator income summary."
        });

    }

});

// Expenses Summary
server.get("/reports/expenses", async (req, res) => {

    try {

        const expenses = await Expense.find({});

        let totalExpenses = 0;

        expenses.forEach(expense => {
            totalExpenses += expense.amount;
        });

        res.status(200).send({
            code: 200,
            totalExpenses: totalExpenses
        });

    } catch (err) {

        res.status(500).send({
            code: 500,
            message: "Error generating expenses summary."
        });

    }

});// ==================== SERVER ====================

server.listen(port, () => console.log(`Server is now running at port ${port}.`));

















// // ==================== MAINTENANCE ====================

// // Add Maintenance
// server.post("/maintenance/add", (req, res) => {

//     let newMaintenance = new Maintenance({
//         unitNumber: req.body.unitNumber,
//         issue: req.body.issue,
//         cost: req.body.cost
//     });

//     newMaintenance.save().then((savedMaintenance, err) => {

//         if(err){

//             res.send("Error adding maintenance.");

//         }else{

//             res.status(201).send({
//                 code: 201,
//                 message: "Maintenance added!",
//                 data: savedMaintenance
//             });

//         }

//     })

// });

// // Get Maintenance
// server.get("/maintenance/get", (req, res) => {

//     Maintenance.find({}).then((result, err) => {

//         if(err){

//             res.send("Error retrieving maintenance records.");

//         }else{

//             res.status(200).send({
//                 code: 200,
//                 data: result
//             });

//         }

//     })

// });

// // ==================== SPARE PARTS ====================

// // Add Parts
// server.post("/parts/add", (req, res) => {

//     let newPart = new Parts({
//         partName: req.body.partName,
//         stock: req.body.stock,
//         price: req.body.price
//     });

//     newPart.save().then((savedPart, err) => {

//         if(err){

//             res.send("Error adding spare part.");

//         }else{

//             res.status(201).send({
//                 code: 201,
//                 message: "Spare part added!",
//                 data: savedPart
//             });

//         }

//     })

// });




//nodemon index.js: start the server in ineterminal
//node i : if newly created, start server in terminal

// //import the installed module of express 
// const express = require("express");
// // import mongoose module
// const mongoose = require("mongoose");
// // provide name for the server
// const server = express(); //invoke  func para umanadar
// // Declare server port
// const port = 5000;

// // Trigger connection to mongoDB thru mongoose
// // mongoose.connect("mongodb://localhost:27017/");
// //if want local, tanggalin srv lin to Local
// // mongoose.connect("mongodb+srv://admin:<db_password>@sd2-manio.knipynl..net/?appName=SD2-MANIO");
// mongoose.connect("mongodb+srv://admin:admin123@sd2-manio.knipynl.mongodb.net/task-management?appName=SD2-MANIO");

// let db = mongoose.connection;

// // Check if connection has error
// db.on("error", () => console.error.bind(console, "Cannot connect to MongoDB."));

// // Check if connection is okay
// db.once("open", () => console.log("MongoDB Atlas Connection Succcess!"));

// //Schema -> blueprint. making sure na align ung data(choose ano ipapasok)
// const taskSchema = new mongoose.Schema({
//     name: String,
//     description: String,
//     isActive: { //is active: malaman if nandon pa or wala na(false: wala na(archive na), true: nandon pa)
//         type: Boolean,
//         default: true
//     },
//     dateAdded: {
//         type: Date,
//         default: Date.now
//     },
//     dateCompleted: Date,
//     status: {
//         type: String,
//         default: "pending"
//     }
//     }
// )//;

// //Model: check if same data inouted because it create database. delivery of data
// const Task = mongoose.model("Task", taskSchema);

// // Middewares: code na may "use"
// server.use(express.json());//express: accepting data in json format only
// server.use(express.urlencoded({extended: true})); //can inout and read. enable to read the input of user. "true"= to connect

// //2 way: req and response

// //http method: get(if maygusto kuhanin. "find"), post(kapag may iniinsert. "insert"), update("Put or patch, delete"), end point"/HOME"(linalagay s aloob ng method)
// server.get("/home", (req, res) => {
//     res.send("Hello from the home endpoint!");
// });//req(request):client humihingi. res(respond): server magbibigay
// //call server, what http method, endpoint, follow res and respond

// server.get("/error", (req, res) => {
//         // res.send("ERROR")//ERESPONSE CAN BE OBJ
//     res.status(404).send({
//         code: 404,
//         message: "Sorry the page cannot be found."
//     })//ERESPONSE CAN BE OBJ
// })

// //if manual this start. 
// server.post("/tasks/add", (req, res) => {
//     Task.findOne({ name: req.body.name }).then((result, err) => {
//         if (result != null && result.name == req.body.name) {
//         res.send("Duplicate found. This task cannot be added!");
//         } else {
//         let newTask = new Task({
//             name: req.body.name,
//             description: req.body.description,
//         });

//         newTask.save().then((savedTask, saveErr) => {
//             if (saveErr) {
//             res.send("There is an error saving the task.");
//             } else {
//             res.status(201).send({
//                 code: 201,
//                 message: "Task is now added!",
//                 data: savedTask,
//             });
//             }
//         });
//         }
//     });
// });

// //"/taskId: best [pract sa vscode not". params instead of body kasi sa url nakalagay ung id. "req.params.taskId" instead of "req.body.taskId" kasi sa url nakalagay ung id.
// server.post("/tasks/edit/:taskId", (req, res) => {
//     Task.findOne({ _id: req.params.taskId }).then((result, err) => {
//         if (result == null) {
//             res.send("Task not found!");
//         } else {
//             result.name = req.body.name;
//             result.description = req.body.description;

//             result.save().then((updatedTask, updateErr) => {
//                 if (updateErr) {
//                     res.send("There is an error updating the task.");
//                 } else {
//                     res.status(200).send({
//                         code: 200,
//                         message: "Task is now updated!",
//                         data: updatedTask,
//                     });
//                 }
//             });
//         }
//     });
// });

// server.post("/tasks/:taskId/mark-complete", (req, res) => {
//     Task.findOne({ _id: req.params.taskId }).then((result, err) => {
//         if (result == null) {
//             res.send("Task not found!");
//         } else {
//             result.status = "complete";
//             result.dateCompleted = new Date();

//             result.save().then((updatedTask, updateErr) => {
//                 if (updateErr) {
//                     res.send("There is an error marking the task as complete.");
//                 } else {
//                     res.status(200).send({
//                         code: 200,
//                         message: "Task is now marked as complete!",
//                         data: updatedTask,
//                     });
//                 }
//             });
//         }
//     });
// });

// //ADD ALL. "get":hhtp point. 
// server.get("/tasks/all", (req, res) => {
//     Task.find({}).then((result, err) => {
//         if(err){
//             res.send("There is an error fetching all tasks.");
//         }else{
//             res.status(200).send({
//                 code: 200,
//                 message: "Here are all tasks.",
//                 count: result.length,
//                 data: result
//             });
//         }
//     })
// })
// //vompleted and pending
// server.get("/tasks/all/completed", (req, res) => {
//     Task.find({status: "complete"}).then((result, err) => {
//         if(err){
//             res.send("There is an error fetching all completed tasks.");
//         }else{
//             res.status(200).send({
//                 code: 200,
//                 message: "Here are all completed tasks.",
//                 count: result.length,
//                 data: result
//             });
//         }
//     })
// })

// server.get("/tasks/all/pending", (req, res) => {
//     Task.find({status: "pending"}).then((result, err) => {
//         if(err){
//             res.send("There is an error fetching all pending tasks.");
//         }else{
//             res.status(200).send({
//                 code: 200,
//                 message: "Here are all pending tasks.",
//                 count: result.length,
//                 data: result
//             });
//         }
//     })
// })

// server.get("/tasks/all/archived", (req, res) => {
//     Task.find({isActive: false}).then((result, err) => {
//         if(err){
//             res.send("There is an error fetching all archived tasks.");
//         }else{
//             res.status(200).send({
//                 code: 200,
//                 message: "Here are all archived tasks.",
//                 count: result.length,
//                 data: result
//             });
//         }
//     })
// })

// server.patch("/tasks/active/:taskId", (req, res) => {
//     Task.findOne({_id: req.params.taskId}).then((result, err) => {
//         if(result == null){
//             res.send("Task not found. Cannot update active status!");
//         }else{
//             if(result.isActive == false){
//                 result.isActive = true;
//             }else{
//                 result.isActive = false;
//             }

//             result.save().then((updatedTask, updateErr) => {
//                 if(updateErr){
//                     res.send("There is an error updating task active status.");
//                 }else{
//                     res.status(200).send({
//                         code: 200,
//                         message: "Task active status is now updated!",
//                         status: updatedTask.isActive,
//                         data: updatedTask
//                     });
//                 }
//             })
//         }
//     })
// })

// server.delete("/task/delete/:taskId", (req, res) => {
//     Task.deleteOne({ _id: req.params.taskId }).then((result, err) => {
//         if (err) {
//             res.send("There is an error deleting the task.");
//         } else {
//             res.status(200).send({
//                 code: 200,
//                 message: "Task is now deleted!",
//                 data: result
//             });
//         }
//     });
// });

// //archiving(hard delete) and unchriving(softdeletion). switch on and off
// //"isActive: false"=archived, "isActive: true"=unarchived. "delete"=hard delete, "update"=soft delete
// //for upodates
// //patch: maliit na item only
// //update: palit buo,name,age...



// //if manual this end: it will take 5mins vs ai 1min
// //PUT FORMAT IN AI, and endpoint

// server.listen(port, () => console.log(`Server is now running at port ${port}.`))


