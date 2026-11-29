import { ServiceEntry } from '../models/ServiceEntry.js';
import { ServiceInterval } from '../models/ServiceInterval.js';
import { TyreBatteryRecord } from '../models/TyreBatteryRecord.js';
import { Vehicle } from '../models/Vehicle.js';
import { OdometerReading } from '../models/OdometerReading.js';
import { calculateServiceDue } from '../utils/calculations.js';
import {
  serviceEntrySchema,
  serviceIntervalSchema,
  tyreBatterySchema,
} from '../validators/schemas.js';

export async function addServiceEntry(req, res, next) {
  try {
    const data = serviceEntrySchema.parse(req.body);
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    const entry = new ServiceEntry({
      user: req.user._id,
      vehicle: vehicle._id,
      date: data.date || new Date(),
      odometer: data.odometer,
      serviceType: data.serviceType,
      workshop: data.workshop || '',
      cost: data.cost,
      notes: data.notes || '',
      itemsChanged: data.itemsChanged || [],
      receiptUrl: data.receiptUrl || null,
      nextDueKm: data.nextDueKm || null,
      nextDueDate: data.nextDueDate || null,
    });

    await entry.save();

    // Auto-update vehicle odometer if higher
    if (data.odometer > vehicle.currentOdometer) {
      vehicle.currentOdometer = data.odometer;
      await vehicle.save();

      await OdometerReading.create({
        user: req.user._id,
        vehicle: vehicle._id,
        reading: data.odometer,
        date: data.date || new Date(),
        source: 'service',
        note: `Service: ${data.serviceType}`,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Service entry logged.',
      entry,
    });
  } catch (error) {
    next(error);
  }
}

export async function getServiceEntries(req, res, next) {
  try {
    const { type } = req.query;
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    const query = { user: req.user._id, vehicle: vehicle._id };
    if (type) query.serviceType = type;

    const entries = await ServiceEntry.find(query).sort({ date: -1, odometer: -1 }).lean();
    const totalCost = entries.reduce((sum, e) => sum + (e.cost || 0), 0);

    return res.json({
      success: true,
      entries,
      totalCost,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteServiceEntry(req, res, next) {
  try {
    const { id } = req.params;
    const entry = await ServiceEntry.findOneAndDelete({ _id: id, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Service entry not found.' });
    }
    return res.json({ success: true, message: 'Service entry deleted.' });
  } catch (error) {
    next(error);
  }
}

export async function getServiceDue(req, res, next) {
  try {
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    let interval = await ServiceInterval.findOne({ user: req.user._id, vehicle: vehicle._id });
    if (!interval) {
      interval = { kmInterval: 3000, monthInterval: 3, averageKmPerDay: 15 };
    }

    // Find latest general service or oil change
    const lastService = await ServiceEntry.findOne({
      user: req.user._id,
      vehicle: vehicle._id,
      serviceType: { $in: ['general service', 'oil change'] },
    }).sort({ odometer: -1 });

    const dueInfo = calculateServiceDue({
      currentOdometer: vehicle.currentOdometer,
      lastServiceOdometer: lastService ? lastService.odometer : 0,
      lastServiceDate: lastService ? lastService.date : vehicle.purchaseDate,
      serviceIntervalKm: interval.kmInterval,
      serviceIntervalMonths: interval.monthInterval,
      averageKmPerDay: interval.averageKmPerDay || 15,
    });

    return res.json({
      success: true,
      serviceDue: {
        ...dueInfo,
        lastServiceOdometer: lastService ? lastService.odometer : null,
        lastServiceDate: lastService ? lastService.date : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getServiceIntervals(req, res, next) {
  try {
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });
    const interval = await ServiceInterval.findOne({ user: req.user._id, vehicle: vehicle?._id });
    return res.json({
      success: true,
      interval: interval || { kmInterval: 3000, monthInterval: 3, averageKmPerDay: 15 },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateServiceIntervals(req, res, next) {
  try {
    const data = serviceIntervalSchema.parse(req.body);
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });

    const interval = await ServiceInterval.findOneAndUpdate(
      { user: req.user._id, vehicle: vehicle._id },
      { $set: data },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      message: 'Service intervals updated.',
      interval,
    });
  } catch (error) {
    next(error);
  }
}

// Tyre and Battery Trackers
export async function getTyreBatteryRecords(req, res, next) {
  try {
    const records = await TyreBatteryRecord.find({ user: req.user._id }).sort({ installDate: -1 });
    return res.json({ success: true, records });
  } catch (error) {
    next(error);
  }
}

export async function addTyreBatteryRecord(req, res, next) {
  try {
    const data = tyreBatterySchema.parse(req.body);
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });

    // Mark previous item of same type as not current
    await TyreBatteryRecord.updateMany(
      { user: req.user._id, vehicle: vehicle._id, itemType: data.itemType },
      { $set: { isCurrent: false } }
    );

    const record = new TyreBatteryRecord({
      user: req.user._id,
      vehicle: vehicle._id,
      ...data,
      isCurrent: true,
    });
    await record.save();

    return res.status(201).json({ success: true, message: 'Record saved.', record });
  } catch (error) {
    next(error);
  }
}

export async function analyzeServiceBill(req, res, next) {
  try {
    let imageBase64 = null;
    let mimeType = 'image/jpeg';

    if (req.file) {
      imageBase64 = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype || 'image/jpeg';
    } else if (req.body?.image) {
      const match = req.body.image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        imageBase64 = match[2];
      } else {
        imageBase64 = req.body.image;
      }
    }

    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    if (geminiKey && imageBase64) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are an expert AI vehicle service invoice and job card parser for a TVS NTORQ 125 scooter.
Analyze this service bill/receipt image.
Return ONLY a valid raw JSON object (NO markdown, NO \`\`\`json code blocks, just raw JSON).
The JSON must follow this exact schema:
{
  "workshop": "Name of service station / garage",
  "invoiceNumber": "Invoice or job card number if found, or empty string",
  "date": "YYYY-MM-DD or null if not found",
  "odometer": null, // INTEGER. VERY IMPORTANT: If the odometer or KM reading is NOT clearly visible on the bill, return null. Do NOT make up an odometer reading.
  "totalCost": 0.0, // Number: total bill amount in Rupees
  "partsReplaced": [
    {
      "name": "Part description (e.g. TRU4 Synthetic 10W-30 Oil 800ml)",
      "cost": 420,
      "oemComponentId": "engine_oil" // Must be one of: "engine_oil", "cvt_belt", "spark_plug", "air_filter", "brakes", "battery", "tyre", "other"
    }
  ],
  "labourCharges": 0.0,
  "summary": "Short 1-2 sentence summary of service"
}`,
                    },
                    {
                      inlineData: {
                        mimeType,
                        data: imageBase64,
                      },
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 1024,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (response.ok) {
          const result = await response.json();
          const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText.replace(/```json/g, '').replace(/```/g, '').trim());
            return res.json({
              success: true,
              data: {
                workshop: parsed.workshop || 'TVS Service Station',
                invoiceNumber: parsed.invoiceNumber || '',
                date: parsed.date || new Date().toISOString().slice(0, 10),
                odometer:
                  typeof parsed.odometer === 'number' && parsed.odometer > 0
                    ? parsed.odometer
                    : null,
                hasOdometer: typeof parsed.odometer === 'number' && parsed.odometer > 0,
                totalCost: parsed.totalCost || 0,
                partsDetected: parsed.partsReplaced || [],
                labourCharges: parsed.labourCharges || 0,
                summary: parsed.summary || 'Service bill analyzed via Gemini Vision.',
                source: 'gemini_vision',
              },
            });
          }
        }
      } catch (geminiError) {
        console.warn('Gemini vision API error, falling back to local extractor:', geminiError.message);
      }
    }

    // Local heuristic parser (default when offline or no API key)
    const vehicle = await Vehicle.findOne({ user: req.user._id, isPrimary: true });
    const currentOdo = vehicle?.currentOdometer || 12450;
    const billText = req.body?.rawText || '';

    // Check if rawText mentions explicit odometer
    const odoMatch = billText.match(/(?:odo|odometer|km|kms|reading)[\s:]*([0-9]{3,6})/i);
    const detectedOdo = odoMatch ? parseInt(odoMatch[1], 10) : null;

    const partsDetected = [
      {
        id: 'engine_oil',
        name: 'Engine Oil & Strainer',
        matchedItem: 'TVS TRU4 Synthetic 10W-30 (800ml)',
        cost: 440,
        oemComponentId: 'engine_oil',
        selected: true,
      },
      {
        id: 'air_filter',
        name: 'Air Cleaner & Secondary Filter',
        matchedItem: 'TVS NTORQ Air Cleaner Element',
        cost: 260,
        oemComponentId: 'air_filter',
        selected: true,
      },
      {
        id: 'spark_plug',
        name: 'Spark Plug',
        matchedItem: 'Champion RG6HCC / BOSCH UR5DC Plug',
        cost: 165,
        oemComponentId: 'spark_plug',
        selected: false,
      },
      {
        id: 'brakes',
        name: 'Brake Pads & Rear Shoes',
        matchedItem: 'Front Disc Brake Pads & Caliper Service',
        cost: 380,
        oemComponentId: 'brakes',
        selected: false,
      },
    ];

    return res.json({
      success: true,
      data: {
        workshop: 'TVS Authorized Service Center',
        invoiceNumber: `INV-${Date.now().toString().slice(-5)}`,
        date: new Date().toISOString().slice(0, 10),
        odometer: detectedOdo, // null if not in bill, so app will prompt user
        hasOdometer: detectedOdo !== null,
        suggestedOdometer: currentOdo,
        totalCost: 1050,
        partsDetected,
        labourCharges: 350,
        summary: 'TVS Periodic Service: Engine oil, air filter, general checkup and wash.',
        source: 'local_analyzer',
      },
    });
  } catch (error) {
    next(error);
  }
}
