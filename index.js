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
      try {
        const result = await tutorCollection.insertOne(tutorData);
        res.send({ success: true, message: 'Tutor added', insertedId: result.insertedId });
      } catch (error) {
        console.error('❌ Insert Tutor Error:', error);
        res.status(500).send({ success: false, error: 'Failed to add tutor' });
      }
    });

    // 👉 GET: All Tutors
    app.get('/tutors', async (req, res) => {
      try {
        const tutors = await tutorCollection.find().toArray();
        res.send(tutors);
      } catch (error) {
        console.error('❌ Fetch Tutors Error:', error);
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
        console.error('❌ Fetch Single Tutor Error:', error);
        res.status(500).send({ success: false, error: 'Failed to fetch tutor' });
      }
    });

    // 👉 POST: Book a Tutor
    app.post('/bookings', async (req, res) => {
      const booking = req.body;
      try {
        const result = await bookingCollection.insertOne(booking);
        res.send({ success: true, message: 'Booking successful', insertedId: result.insertedId });
      } catch (error) {
        console.error('❌ Booking Error:', error);
        res.status(500).send({ success: false, error: 'Failed to book tutor' });
      }
    });

    // ✅ Ping to test connection
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected to MongoDB successfully");
  } catch (err) {
    console.error('❌ MongoDB Connection Failed:', err);
  }
}

run().catch(console.dir);

// ✅ Base Route
app.get('/', (req, res) => {
  res.send('🌐 Online Tutor Booking API is running!');
});

// ✅ Server Listen
app.listen(port, () => {
  console.log(`🚀 Server is listening on port ${port}`);
});