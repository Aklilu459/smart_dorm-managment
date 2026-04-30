import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const AddBlock = () => {
  const [blocks, setBlocks] = useState([]);
  const [blockForm, setBlockForm] = useState({
    name: '',
    type: 'Male',
    floors: 4,
    roomsPerFloor: 28,
    studentsPerRoom: 6,
  });
  const [blockFormErrors, setBlockFormErrors] = useState({});
  const [blockFormLoading, setBlockFormLoading] = useState(false);

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchBlocks = async () => {
    try {
      const response = await fetch('http://localhost/backend/list_blocks.php');
      const data = await response.json();
      if (data.success) {
        setBlocks(data.blocks);
      } else {
        alert('Failed to fetch blocks.');
      }
    } catch (error) {
      console.error('Error fetching blocks:', error);
      alert('An error occurred while fetching blocks.');
    }
  };

  const handleBlockFormChange = (e) => {
    const { name, value } = e.target;
    setBlockForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateBlockForm = () => {
    const errors = {};
    if (!blockForm.name.trim()) errors.name = 'Block name is required';
    if (!blockForm.type) errors.type = 'Block type is required';
    if (blockForm.floors <= 0) errors.floors = 'Number of floors must be greater than 0';
    if (blockForm.roomsPerFloor <= 0) errors.roomsPerFloor = 'Rooms per floor must be greater than 0';
    if (blockForm.studentsPerRoom <= 0) errors.studentsPerRoom = 'Students per room must be greater than 0';
    setBlockFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddBlock = async (e) => {
    e.preventDefault();
    if (!validateBlockForm()) return;

    setBlockFormLoading(true);
    try {
      const response = await fetch('http://localhost/backend/add_block.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(blockForm),
      });
      const data = await response.json();
      if (data.success) {
        alert('Block added successfully!');
        setBlockForm({ name: '', type: 'Male', floors: 4, roomsPerFloor: 28, studentsPerRoom: 6 });
        setBlockFormErrors({});
        fetchBlocks(); // Refresh the block list
      } else {
        alert(`Failed to add block: ${data.message}`);
      }
    } catch (error) {
      console.error('Error adding block:', error);
      alert('An error occurred while adding the block.');
    } finally {
      setBlockFormLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h3>Add New Block</h3>
      <form onSubmit={handleAddBlock}>
        <div className="mb-3">
          <label className="form-label">Block Name</label>
          <input
            type="text"
            className={`form-control ${blockFormErrors.name ? 'is-invalid' : ''}`}
            name="name"
            value={blockForm.name}
            onChange={handleBlockFormChange}
            required
          />
          {blockFormErrors.name && <div className="invalid-feedback">{blockFormErrors.name}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">Block Type</label>
          <select
            className={`form-select ${blockFormErrors.type ? 'is-invalid' : ''}`}
            name="type"
            value={blockForm.type}
            onChange={handleBlockFormChange}
            required
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          {blockFormErrors.type && <div className="invalid-feedback">{blockFormErrors.type}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">Number of Floors</label>
          <input
            type="number"
            className={`form-control ${blockFormErrors.floors ? 'is-invalid' : ''}`}
            name="floors"
            value={blockForm.floors}
            onChange={handleBlockFormChange}
            min="1"
            required
          />
          {blockFormErrors.floors && <div className="invalid-feedback">{blockFormErrors.floors}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">Rooms per Floor</label>
          <input
            type="number"
            className={`form-control ${blockFormErrors.roomsPerFloor ? 'is-invalid' : ''}`}
            name="roomsPerFloor"
            value={blockForm.roomsPerFloor}
            onChange={handleBlockFormChange}
            min="1"
            required
          />
          {blockFormErrors.roomsPerFloor && <div className="invalid-feedback">{blockFormErrors.roomsPerFloor}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">Students per Room</label>
          <input
            type="number"
            className={`form-control ${blockFormErrors.studentsPerRoom ? 'is-invalid' : ''}`}
            name="studentsPerRoom"
            value={blockForm.studentsPerRoom}
            onChange={handleBlockFormChange}
            min="1"
            required
          />
          {blockFormErrors.studentsPerRoom && <div className="invalid-feedback">{blockFormErrors.studentsPerRoom}</div>}
        </div>
        <button type="submit" className="btn btn-primary" disabled={blockFormLoading}>
          {blockFormLoading ? 'Adding...' : 'Add Block'}
        </button>
      </form>

      <h3 className="mt-5">Registered Blocks</h3>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Type</th>
            <th>Floors</th>
            <th>Rooms per Floor</th>
            <th>Students per Room</th>
          </tr>
        </thead>
        <tbody>
          {blocks.map((block, index) => (
            <tr key={block.id}>
              <td>{index + 1}</td>
              <td>{block.name}</td>
              <td>{block.type}</td>
              <td>{block.floors}</td>
              <td>{block.rooms_per_floor}</td>
              <td>{block.students_per_room}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AddBlock;