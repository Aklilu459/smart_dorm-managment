// Room Allocation System

// Define the Room, Floor, and Block structure
class Room {
  constructor(id, capacity) {
    this.id = id; // Room ID (e.g., 101, 102)
    this.capacity = capacity; // Maximum capacity of the room
    this.occupants = []; // List of assigned students
  }

  isFull() {
    return this.occupants.length >= this.capacity;
  }

  addStudent(student) {
    if (!this.isFull()) {
      this.occupants.push(student);
      return true;
    }
    return false;
  }
}

class Floor {
  constructor(floorNumber, roomsPerFloor, roomCapacity) {
    this.rooms = [];
    for (let i = 1; i <= roomsPerFloor; i++) {
      const roomId = parseInt(`${floorNumber}${i.toString().padStart(2, '0')}`);
      this.rooms.push(new Room(roomId, roomCapacity));
    }
  }
}

class Block {
  constructor(blockId, floors, roomsPerFloor, roomCapacity) {
    this.blockId = blockId; // Male or Female
    this.floors = [];
    for (let i = 1; i <= floors; i++) {
      this.floors.push(new Floor(i, roomsPerFloor, roomCapacity));
    }
  }
}

// Define the Student schema
class Student {
  constructor(id, gender, college, department, fullName) {
    this.id = id;
    this.gender = gender;
    this.college = college;
    this.department = department;
    this.fullName = fullName;
  }
}

// Sorting Logic
function sortStudents(students) {
  return students.sort((a, b) => {
    if (a.college !== b.college) {
      return a.college.localeCompare(b.college);
    }
    if (a.department !== b.department) {
      return a.department.localeCompare(b.department);
    }
    return a.fullName.localeCompare(b.fullName);
  });
}

// Automated Placement Logic
function assignStudentsToRooms(block, students) {
  let pointer = 0; // Pointer to the current room
  const rooms = block.floors.flatMap(floor => floor.rooms);

  for (const student of students) {
    while (pointer < rooms.length && !rooms[pointer].addStudent(student)) {
      pointer++;
    }

    if (pointer >= rooms.length) {
      console.warn(`Overflow: Student ${student.fullName} could not be assigned.`);
      student.status = 'Waiting List';
    } else {
      student.status = 'Assigned';
    }
  }
}

// Automatic Assignment Function
function autoAssignStudents(block, students) {
  // Step 1: Filter students by gender
  const filteredStudents = students.filter(student => student.gender === block.blockId);

  // Step 2: Sort students by college, department, and name
  const sortedStudents = sortStudents(filteredStudents);

  // Step 3: Assign students to rooms
  assignStudentsToRooms(block, sortedStudents);

  // Step 4: Handle overflow
  const waitingList = sortedStudents.filter(student => student.status === 'Waiting List');

  return { assignedBlock: block, waitingList };
}

// Fetch students from the database
const fetch = require('node-fetch'); // Import fetch for database calls
const dotenv = require('dotenv'); // Import dotenv for environment variables

dotenv.config(); // Load environment variables

// Fetch students from the database
async function fetchStudentsFromDatabase() {
  try {
    const databaseUrl = process.env.DATABASE_URL || 'http://localhost/backend/list_students.php';
    const response = await fetch(databaseUrl);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.success && Array.isArray(data.students)) {
      return data.students.map(student => new Student(
        student.id,
        student.gender,
        student.college,
        student.department,
        student.fullName
      ));
    } else {
      throw new Error('Failed to fetch students or invalid data format.');
    }
  } catch (error) {
    console.error('Error fetching students from database:', error);
    return [];
  }
}

// Example Usage
const maleBlock = new Block('Male', 4, 28, 6);
const femaleBlock = new Block('Female', 4, 28, 6);

// Example Execution with Male and Female Blocks Only
(async () => {
  const maleBlock = new Block('Male', 4, 28, 6); // Male block
  const femaleBlock = new Block('Female', 4, 28, 6); // Female block

  try {
    const students = await fetchStudentsFromDatabase();

    if (students.length === 0) {
      console.warn('No students fetched from the database.');
      return;
    }

    // Filter students by gender
    const maleStudents = students.filter(student => student.gender === 'Male');
    const femaleStudents = students.filter(student => student.gender === 'Female');

    // Assign students to respective blocks
    const maleResults = autoAssignStudents(maleBlock, maleStudents);
    const femaleResults = autoAssignStudents(femaleBlock, femaleStudents);

    console.log('Male Block:', maleResults.assignedBlock);
    console.log('Male Waiting List:', maleResults.waitingList);
    console.log('Female Block:', femaleResults.assignedBlock);
    console.log('Female Waiting List:', femaleResults.waitingList);
  } catch (error) {
    console.error('Error during the assignment process:', error);
  }
})();