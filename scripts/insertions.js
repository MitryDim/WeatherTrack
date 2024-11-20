const locations = ["Paris", "Lille", "Lyon", "Caen", "Tours"];
const insertedLocations = new Set();

async function insertData() {
  for (let i = 0; i < 100000; i++) {
    const location = locations[Math.floor(Math.random() * locations.length)];
    const randomYear = Math.floor(Math.random() * 50) + 1970;
    const randomMonth = Math.floor(Math.random() * 12);
    const randomDay = Math.floor(Math.random() * 28) + 1;

    const baseDate = new Date(randomYear, randomMonth, randomDay);
    const formattedDate = baseDate.toISOString().split("T")[0];
    const locationDateKey = `${location}-${formattedDate}`;

    if (insertedLocations.has(locationDateKey)) {
      continue;
    }

    insertedLocations.add(locationDateKey);

    const payload = JSON.stringify({
      location: location,
      temperature: Math.random() * 30,
      humidity: Math.random() * 100,
      date: formattedDate,
    });

    const params = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    };

    try {
      const res = await fetch("http://localhost:3000/weather/data",
        params
      );
      if (!res.ok) {
        console.error(`Failed to insert data: ${res.statusText}`);
      }
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  }
}

insertData();
