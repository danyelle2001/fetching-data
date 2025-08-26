//import mongo stuff to connect to server
const { MongoClient, ObjectId } = require("mongodb");


class Library {
  constructor(dbUrl, dbName, collName) {
    this.dbUrl = dbUrl;
    this.dbName = dbName;
    this.collName = collName;
    this.dbClient = null;
  }

  // Connect client
  async client() {
    if (!this.dbClient) {
      console.log(`Connecting to ${this.dbUrl}...`);
      this.dbClient = await MongoClient.connect(this.dbUrl);
      console.log("Connected to database.");
    }
    return this.dbClient;
  }

  // Test connection
  async test() {
    const client = await this.client();
    await client.close();
    console.log("Connection closed.");
  }

  // Access collection
  async collection() {
    const client = await this.client();
    const db = client.db(this.dbName);
    return db.collection(this.collName);
  }

  // Get all books
  async allBooks() {
    const collection = await this.collection();
    return collection.find({}).toArray();
  }

  // Find one book by ID
  async findOneBook(id) {
    const collection = await this.collection();
    const docId = new ObjectId(id);
    return collection.findOne({ _id: docId });
  }

  // Find many books with query
  async findManyBooks(query) {
    const collection = await this.collection();
    return collection.find(query).toArray();
  }

  // Add new book
  async addBook(info) {
    const collection = await this.collection();
    const result = await collection.insertOne(info);
    console.log("Book successfully added:", result.insertedId);
    return result;
  }

  // Update a book
  async changeBook(id, newInfo) {
    const collection = await this.collection();
    const mongoId = new ObjectId(id);
    const infoObj = { $set: newInfo };
    const result = await collection.updateOne({ _id: mongoId }, infoObj);
    console.log("Book successfully updated.");
    return result;
  }

  // Remove a book
  async removeBook(id) {
    const collection = await this.collection();
    const mongoId = new ObjectId(id);
    const result = await collection.deleteOne({ _id: mongoId });
    console.log("Book successfully removed.");
    return result;
  }
}

module.exports = Library;
