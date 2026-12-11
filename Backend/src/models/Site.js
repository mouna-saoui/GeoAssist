const mongoose = require("mongoose");

const siteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    secteur: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v) =>
            v.length === 2 && v[0] >= -180 && v[0] <= 180 && v[1] >= -90 && v[1] <= 90,
          message: "Invalid GeoJSON coordinates [longitude, latitude]",
        },
      },
    },
  },
  { timestamps: true }
);

siteSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Site", siteSchema);
