const express = require("express");
const mongoose = require("mongoose");
const server = express();

const port = 5000;

mongoose.connect("mongodb://admin:admin123@ac-4hfb81s-shard-00-00.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-01.knipynl.mongodb.net:27017,ac-4hfb81s-shard-00-02.knipynl.mongodb.net:27017/Final?ssl=true&replicaSet=atlas-o5zbe9-shard-0&authSource=admin&appName=SD2-MANIO");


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

// Reset Boundary and Expense
server.delete("/boundarie/reset/:id", async (req, res) => {

    try {

        const boundaryResult = await Boundary.findByIdAndDelete(req.params.id);
        const expenseResult = await Expense.findByIdAndDelete(req.params.id);

        if (!boundaryResult && !expenseResult) {
            return res.status(404).send({
                code: 404,
                message: "No boundary or expense found with the provided id."
            });
        }

        res.status(200).send({
            code: 200,
            message: "Boundary and expense reset successfully.",
            boundaryDeleted: !!boundaryResult,
            expenseDeleted: !!expenseResult
        });

    } catch (err) {

        res.status(500).send({
            code: 500,
            message: "Error resetting boundary and expense."
        });

    }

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

});

server.listen(port, () => console.log(`Server is now running at port ${port}.`));

