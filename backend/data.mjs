import {DatabaseSync} from 'node:sqlite';
export function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS restaurants(id INTEGER PRIMARY KEY,name TEXT,cuisine TEXT,description TEXT,price INTEGER,rating REAL,minutes INTEGER,diet TEXT,open INTEGER,image TEXT);
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,password TEXT);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user INTEGER REFERENCES users,expires INTEGER);
    CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY,restaurant INTEGER REFERENCES restaurants,user INTEGER REFERENCES users,stars INTEGER,comment TEXT);`);
  if (!db.prepare('SELECT id FROM restaurants LIMIT 1').get()) {
    const add=db.prepare('INSERT INTO restaurants VALUES(?,?,?,?,?,?,?,?,?,?)');
    const places=['Yaba','Garki','Bodija','Wuse','Surulere','GRA','Lekki','Maitama','Ikeja','Asokoro'];
    const dishes=[['Ember Yard','Suya','Pepper-rubbed beef with sliced onions','High protein'],['Clay Pot','Swallow','Pounded yam and okra soup','Vegetarian options'],['Sunday Rice','Jollof','Smoky party rice with fried plantain','Vegan options'],['Creek Kitchen','Pepper Soup','Catfish in a fragrant pepper broth','Pescatarian'],['Bean House','Nigerian','Steamed moi moi with garden pepper','Vegetarian options'],['Coconut Spoon','Desserts','Coconut pudding and seasonal fruit','Vegan options']];
    db.exec('BEGIN');
    try {for(const [i,place] of places.entries()) for(const [j,[name,cuisine,meal,diet]] of dishes.entries()){
      const id=i*dishes.length+j+1;
      add.run(id,place+' '+name,cuisine,meal+' in '+place+'.',1+id%4,Math.round((3.5+id%16/10)*10)/10,15+id*7%46,diet,Number(id%5!==0),'placeholder');
    } db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
  }
  return db;
}
