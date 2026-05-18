const express = require("express");
const mongoose = require("mongoose");
const server = express();

const port = 5000;

mongoose.connect("mongodb+srv://admin:admin123@sd2-manio.knipynl.mongodb.net/modernjeep-boundary?appName=ModernJeep");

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
    date: {
        type: Date,
        default: Date.now
    }
});

// Maintenance Schema
const maintenanceSchema = new mongoose.Schema({
    unitNumber: String,
    issue: String,
    cost: Number,
    date: {
        type: Date,
        default: Date.now
    }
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
const Maintenance = mongoose.model("Maintenance", maintenanceSchema);
const Parts = mongoose.model("Parts", partsSchema);

// ==================== MIDDLEWARES ====================

server.use(express.json());
server.use(express.urlencoded({extended: true}));

// ==================== HOME ====================

server.get("/home", (req, res) => {
    res.send("Welcome to ModernJeep Boundary Accounting API!");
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

// Update Unit
server.put("/jeeps/update/:id", (req, res) => {

    Jeep.findByIdAndUpdate(req.params.id, {
        driverName: req.body.driverName,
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

// Delete Unit
server.delete("/jeeps/delete/:id", (req, res) => {

    Jeep.findByIdAndDelete(req.params.id).then((deletedJeep, err) => {

        if(err){

            res.send("Error in deleting jeep.");

        }else{

            res.status(200).send({
                code: 200,
                message: "Jeep deleted successfully!",
                data: deletedJeep
            });

        }

    })

});

// ==================== BOUNDARY LOGS ====================

// Add Boundary
server.post("/boundary/add", (req, res) => {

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

// Get Logs
server.get("/boundary/get", (req, res) => {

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
server.put("/boundary/update/:id", (req, res) => {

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

// ==================== MAINTENANCE ====================

// Add Maintenance
server.post("/maintenance/add", (req, res) => {

    let newMaintenance = new Maintenance({
        unitNumber: req.body.unitNumber,
        issue: req.body.issue,
        cost: req.body.cost
    });

    newMaintenance.save().then((savedMaintenance, err) => {

        if(err){

            res.send("Error adding maintenance.");

        }else{

            res.status(201).send({
                code: 201,
                message: "Maintenance added!",
                data: savedMaintenance
            });

        }

    })

});

// Get Maintenance
server.get("/maintenance/get", (req, res) => {

    Maintenance.find({}).then((result, err) => {

        if(err){

            res.send("Error retrieving maintenance records.");

        }else{

            res.status(200).send({
                code: 200,
                data: result
            });

        }

    })

});

// ==================== SPARE PARTS ====================

// Add Parts
server.post("/parts/add", (req, res) => {

    let newPart = new Parts({
        partName: req.body.partName,
        stock: req.body.stock,
        price: req.body.price
    });

    newPart.save().then((savedPart, err) => {

        if(err){

            res.send("Error adding spare part.");

        }else{

            res.status(201).send({
                code: 201,
                message: "Spare part added!",
                data: savedPart
            });

        }

    })

});

// Update Stock
server.put("/parts/update/:id", (req, res) => {

    Parts.findByIdAndUpdate(req.params.id, {
        stock: req.body.stock,
        price: req.body.price
    }, {new: true}).then((updatedPart, err) => {

        if(err){

            res.send("Error updating stock.");

        }else{

            res.status(200).send({
                code: 200,
                message: "Stock updated successfully!",
                data: updatedPart
            });

        }

    })

});

// Delete Parts
server.delete("/parts/delete/:id", (req, res) => {

    Parts.findByIdAndDelete(req.params.id).then((deletedPart, err) => {

        if(err){

            res.send("Error deleting spare part.");

        }else{

            res.status(200).send({
                code: 200,
                message: "Spare part deleted!",
                data: deletedPart
            });

        }

    })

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

// Expenses Summary
server.get("/reports/expenses", async (req, res) => {

    Maintenance.find({}).then((result, err) => {

        if(err){

            res.send("Error generating expenses summary.");

        }else{

            let totalExpenses = 0;

            result.forEach(maintenance => {
                totalExpenses += maintenance.cost;
            });

            res.status(200).send({
                code: 200,
                totalExpenses: totalExpenses
            });

        }

    })

});

// ==================== SERVER ====================

server.listen(port, () => console.log(`Server is now running at port ${port}.`));