import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import { tokens } from "../../theme";
import { mockDataContacts } from "../../data/mockData";
import Header from "../../components/Header";
import { useTheme } from "@mui/material";
import { useLanguage } from "../../scenes/context/LanguageContext";
import { useSearch } from "../../scenes/context/SearchContext";
import { useAuth } from "../../scenes/auth/AuthContext";

const Contacts = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { t } = useLanguage();
  const { searchValue = "" } = useSearch();
  const { user } = useAuth(); // Added user authentication

  // Load added contacts from localStorage
  const [addedContacts, setAddedContacts] = useState(() => {
    const saved = localStorage.getItem("addedContacts");
    return saved ? JSON.parse(saved) : [];
  });

  // State for add dialog
  const [isAdding, setIsAdding] = useState(false);
  const [newContact, setNewContact] = useState({});

  // State for edit dialog
  const [isEditing, setIsEditing] = useState(false);
  const [editContact, setEditContact] = useState(null);

  // All contacts combined (mock + added)
  const allContacts = [...mockDataContacts, ...addedContacts];

  // Filtering with search
  const filteredData =
    searchValue.trim() === ""
      ? allContacts
      : allContacts.filter((contact) => {
          const query = searchValue.toLowerCase();
          return (
            contact.name?.toLowerCase().includes(query) ||
            contact.email?.toLowerCase().includes(query) ||
            contact.phone?.toLowerCase().includes(query) ||
            contact.address?.toLowerCase().includes(query) ||
            contact.city?.toLowerCase().includes(query) ||
            contact.zipCode?.toLowerCase().includes(query)
          );
        });

  // Handle input changes in Add dialog
  const handleAddChange = (field, value) => {
    setNewContact((prev) => ({ ...prev, [field]: value }));
  };

  // Generate unique registration ID (6-digit number)
  const generateUniqueRegistrarId = () => {
    const existingIds = new Set(allContacts.map((c) => c.registrarId));
    let id;
    do {
      id = Math.floor(100000 + Math.random() * 900000).toString();
    } while (existingIds.has(id));
    return id;
  };

  // Add new contact save
  const handleAddSave = () => {
    if (
      !newContact.name ||
      !newContact.age ||
      !newContact.phone ||
      !newContact.email ||
      !newContact.address ||
      !newContact.city ||
      !newContact.zipCode
    ) {
      alert(t("Please fill all fields"));
      return;
    }

    // Assign new id: max existing id + 1
    const maxId =
      allContacts.reduce((max, c) => (c.id > max ? c.id : max), 0) || 0;

    const contactToAdd = {
      id: maxId + 1,
      registrarId: generateUniqueRegistrarId(),
      ...newContact,
      age: Number(newContact.age),
    };

    const updated = [...addedContacts, contactToAdd];
    setAddedContacts(updated);
    localStorage.setItem("addedContacts", JSON.stringify(updated));

    setNewContact({});
    setIsAdding(false);
  };

  // Open Edit dialog with selected contact
  const handleEditClick = (contact) => {
    setEditContact(contact);
    setIsEditing(true);
  };

  // Handle edit input change
  const handleEditChange = (field, value) => {
    setEditContact((prev) => ({
      ...prev,
      [field]: field === "age" ? Number(value) : value,
    }));
  };

  // Save edits
  const handleEditSave = () => {
    if (
      !editContact.name ||
      !editContact.age ||
      !editContact.phone ||
      !editContact.email ||
      !editContact.address ||
      !editContact.city ||
      !editContact.zipCode
    ) {
      alert(t("Please fill all fields"));
      return;
    }

    // If editing mock contact — promote it to addedContacts for persistence
    const isMockContact = mockDataContacts.some((c) => c.id === editContact.id);
    if (isMockContact) {
      // Remove old if exists in addedContacts
      const filteredAdded = addedContacts.filter(
        (c) => c.id !== editContact.id
      );

      const updated = [...filteredAdded, editContact];
      setAddedContacts(updated);
      localStorage.setItem("addedContacts", JSON.stringify(updated));
    } else {
      // Just update in addedContacts
      const updated = addedContacts.map((c) =>
        c.id === editContact.id ? editContact : c
      );
      setAddedContacts(updated);
      localStorage.setItem("addedContacts", JSON.stringify(updated));
    }

    setIsEditing(false);
    setEditContact(null);
  };

  // Delete contact
  const handleDelete = (id) => {
    if (
      window.confirm(
        t("Are you sure you want to delete this contact? This action cannot be undone.")
      )
    ) {
      const updated = addedContacts.filter((c) => c.id !== id);
      setAddedContacts(updated);
      localStorage.setItem("addedContacts", JSON.stringify(updated));
      setIsEditing(false);
      setEditContact(null);
    }
  };

  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },
    { field: "registrarId", headerName: t("Registrar ID") },
    {
      field: "name",
      headerName: t("Name"),
      flex: 1,
      cellClassName: "name-column--cell",
    },
    {
      field: "age",
      headerName: t("Age"),
      type: "number",
      headerAlign: "left",
      align: "left",
    },
    {
      field: "phone",
      headerName: t("Phone Number"),
      flex: 1,
    },
    {
      field: "email",
      headerName: t("Email"),
      flex: 1,
    },
    {
      field: "address",
      headerName: t("Address"),
      flex: 1,
    },
    {
      field: "city",
      headerName: t("City"),
      flex: 1,
    },
    {
      field: "zipCode",
      headerName: t("Zip Code"),
      flex: 1,
    },
    {
      field: "actions",
      headerName: t("Actions"),
      flex: 1,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Button
          type="button"
          color="secondary"
          variant="outlined"
          startIcon={<EditIcon />}
          size="small"
          onClick={() => handleEditClick(params.row)}
          sx={{ minWidth: 80 }}
        >
          {t("Edit")}
        </Button>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Header
        title={t("Contacts")}
        subtitle={t("List of Contacts for Future Reference")}
      />

      {/* Add Button */}
      <Button
        variant="contained"
        color="secondary"
        onClick={() => setIsAdding(true)}
        sx={{ mb: 2 }}
      >
        {t("Add Contact")}
      </Button>

      <Box
        m="0 0 0 0"
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .name-column--cell": {
            color: colors.greenAccent[300],
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[700],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[700],
          },
          "& .MuiCheckbox-root": {
            color: `${colors.greenAccent[200]} !important`,
          },
          "& .MuiDataGrid-toolbarContainer .MuiButton-text": {
            color: `${colors.grey[100]} !important`,
          },
        }}
      >
        <DataGrid
          rows={filteredData}
          columns={columns}
          components={{ Toolbar: GridToolbar }}
          pagination
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
        />
      </Box>

      {/* Add Dialog */}
      <Dialog open={isAdding} onClose={() => setIsAdding(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Add New Contact")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
          {[
            "name",
            "age",
            "phone",
            "email",
            "address",
            "city",
            "zipCode",
          ].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={t(field.charAt(0).toUpperCase() + field.slice(1))}
              fullWidth
              type={field === "age" ? "number" : "text"}
              value={newContact[field] || ""}
              onChange={(e) => handleAddChange(field, e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                sx: {
                  backgroundColor: colors.blueAccent[900],
                  borderRadius: 1,
                  color: "white",
                },
              }}
              sx={{ mb: 1 }}
            />
          ))}
        </DialogContent>
        <DialogActions
          sx={{
            backgroundColor: colors.blueAccent[900],
            padding: "12px 24px",
          }}
        >
          <Button
            onClick={() => setIsAdding(false)}
            variant="outlined"
            color="secondary"
          >
            {t("Cancel")}
          </Button>
          <Button onClick={handleAddSave} variant="contained" color="secondary">
            {t("Add")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditing} onClose={() => setIsEditing(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Edit Contact")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
          {[
            "name",
            "age",
            "phone",
            "email",
            "address",
            "city",
            "zipCode",
          ].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={t(field.charAt(0).toUpperCase() + field.slice(1))}
              fullWidth
              type={field === "age" ? "number" : "text"}
              value={editContact?.[field] || ""}
              onChange={(e) => handleEditChange(field, e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                sx: {
                  backgroundColor: colors.blueAccent[900],
                  borderRadius: 1,
                  color: "white",
                },
              }}
              sx={{ mb: 1 }}
            />
          ))}
        </DialogContent>
        <DialogActions
          sx={{
            backgroundColor: colors.blueAccent[900],
            padding: "12px 24px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {/* Only show delete button for admin users */}
          {user?.role === 'admin' ? (
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleDelete(editContact?.id)}
            >
              {t("Delete")}
            </Button>
          ) : (
            <Box>{/* Empty box to maintain spacing */}</Box>
          )}

          <Box>
            <Button
              onClick={() => setIsEditing(false)}
              variant="outlined"
              color="secondary"
              sx={{ mr: 1 }}
            >
              {t("Cancel")}
            </Button>
            <Button onClick={handleEditSave} variant="contained" color="secondary">
              {t("Save")}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Contacts;