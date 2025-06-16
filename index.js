require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@phlearner.tk4afnk.mongodb.net/?retryWrites=true&w=majority&appName=PHLearner`;

// ✅ MongoDB Client Setup
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

// ✅ Main Server Logic
async function run() {
  try {
    const database = client.db('tutorsDB');
    const tutorCollection = database.collection('tutors');
    const bookingCollection = database.collection('bookings');

    // 👉 POST: Add a new tutor
    app.post('/tutors', async (req, res) => {
      const tutorData = req.body;
      tutorData.review = 0;
      try {
        const result = await tutorCollection.insertOne(tutorData);
        res.send({ success: true, message: 'Tutor added', insertedId: result.insertedId });
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to add tutor' });
      }
    });

    // 👉 GET: All Tutors
    app.get('/tutors', async (req, res) => {
      try {
        const tutors = await tutorCollection.find().toArray();
        res.send(tutors);
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to fetch tutors' });
      }
    });

    // 👉 GET: Single Tutor by ID
    app.get('/tutors/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const tutor = await tutorCollection.findOne({ _id: new ObjectId(id) });
        if (tutor) {
          res.send(tutor);
        } else {
          res.status(404).send({ success: false, error: 'Tutor not found' });
        }
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to fetch tutor' });
      }
    });

    // 👉 PATCH: Increase Review Count
    app.patch('/tutors/review/:id', async (req, res) => {
      const tutorId = req.params.id;
      try {
        const result = await tutorCollection.updateOne(
          { _id: new ObjectId(tutorId) },
          { $inc: { review: 1 } }
        );
        if (result.modifiedCount > 0) {
          res.send({ success: true, message: 'Review count updated' });
        } else {
          res.status(404).send({ success: false, message: 'Tutor not found or unchanged' });
        }
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to update review' });
      }
    });

    // 👉 POST: Book a Tutor
    app.post('/bookings', async (req, res) => {
      const booking = {
        ...req.body,
        reviewed: false // 👈 Add reviewed flag
      };
      try {
        const result = await bookingCollection.insertOne(booking);
        res.send({ success: true, message: 'Booking successful', insertedId: result.insertedId });
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to book tutor' });
      }
    });

    // 👉 GET: All Bookings for Specific User
    app.get('/bookings/:email', async (req, res) => {
      const email = req.params.email;
      try {
        const bookings = await bookingCollection.find({ email }).toArray();
        res.send(bookings);
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to fetch bookings' });
      }
    });

    // 👉 PATCH: Mark booking as reviewed
    app.patch('/bookings/reviewed/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const result = await bookingCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { reviewed: true } }
        );
        if (result.modifiedCount > 0) {
          res.send({ success: true, message: 'Booking marked as reviewed' });
        } else {
          res.status(404).send({ success: false, message: 'Booking not found or already reviewed' });
        }
      } catch (error) {
        res.status(500).send({ success: false, error: 'Failed to update booking review status' });
      }
    });

    // 👉 GET: Language Categories (Static)
    app.get('/categories', (req, res) => {
      const categories = [
        { title: "English", icon: "FaLanguage", path: "english" },
        { title: "Spanish", icon: "GiTalk", path: "spanish" },
        { title: "French", icon: "SiGoogletranslate", path: "french" },
        { title: "German", icon: "FaGlobe", path: "german" },
        { title: "Chinese", icon: "TbLanguageHiragana", path: "chinese" },
        { title: "Arabic", icon: "GiEgyptianProfile", path: "arabic" },
        { title: "Japanese", icon: "TbLanguageHiragana", path: "japanese" },
        { title: "Hindi", icon: "GiIndiaGate", path: "hindi" },
        { title: "Bengali", icon: "MdOutlineLanguage", path: "bengali" },
        { title: "Korean", icon: "MdTranslate", path: "korean" },
        { title: "Italian", icon: "FaLanguage", path: "italian" },
        { title: "Russian", icon: "TbWorld", path: "russian" },
      ];
      res.send(categories);
    });

    // ✅ Ping Test
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB successfully");
  } catch (err) {
    console.error('❌ MongoDB Connection Failed:', err);
  }
}

run().catch(console.dir);

// ✅ Root Route
app.get('/', (req, res) => {
  res.send('🌐 Online Tutor Booking API is running!');
});

// ✅ Start Server
app.listen(port, () => {
  console.log(`🚀 Server is listening on port ${port}`);
});