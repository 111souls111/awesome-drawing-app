const mongoose = require('mongoose');

const drawingSchema = new mongoose.Schema({
    username: { type: String, required: true },
    data: { type: Object, required: true }, // JSON of strokes
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Drawing', drawingSchema);
