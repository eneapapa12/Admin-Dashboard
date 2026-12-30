import { Box, Typography, useTheme, Button } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { tokens } from '../../theme';
import { mockDataTeam } from '../../data/mockData';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import Header from '../../components/Header';
import { useLanguage } from "../../scenes/context/LanguageContext";
import { useSearch } from "../../scenes/context/SearchContext";
import Cookies from "js-cookie";
import EditIcon from "@mui/icons-material/Edit";
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useAuth } from "../../scenes/auth/AuthContext";
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Team = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { t } = useLanguage();
  const { searchValue = "" } = useSearch();
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    return JSON.parse(Cookies.get("registeredUsers") || "[]");
  });

  const [mockRemovedIds, setMockRemovedIds] = useState([]);

  const visibleMockUsers = mockDataTeam.filter(u => !mockRemovedIds.includes(u.id));

  const combinedData = [
    ...visibleMockUsers,
    ...registeredUsers.map((user, index) => ({
      ...user,
      id: visibleMockUsers.length + index + 1,
    })),
  ];

  const filteredData = searchValue.trim() === ""
    ? combinedData
    : combinedData.filter((user) => {
        const query = searchValue.toLowerCase();
        return (
          user.name?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          user.phone?.toLowerCase().includes(query)
        );
      });

  const handleEditClick = (user) => {
    setEditUser(user);
    setIsEditing(true);
  };

  const handleEditChange = (field, value) => {
    setEditUser((prev) => ({
      ...prev,
      [field]: field === "age" ? Number(value) : value,
    }));
  };

  const handleEditSave = () => {
    if (!editUser.name || !editUser.age || !editUser.phone || !editUser.email) {
      alert(t("Please fill all fields"));
      return;
    }

    const isMockUser = mockDataTeam.some(u => u.id === editUser.id);

    if (isMockUser) {
      const newRegisteredUser = { ...editUser };
      const updatedRegisteredUsers = [...registeredUsers, newRegisteredUser];
      setRegisteredUsers(updatedRegisteredUsers);
      Cookies.set("registeredUsers", JSON.stringify(updatedRegisteredUsers));
    } else {
      const updatedRegisteredUsers = registeredUsers.map(u =>
        u.id === editUser.id ? editUser : u
      );
      setRegisteredUsers(updatedRegisteredUsers);
      Cookies.set("registeredUsers", JSON.stringify(updatedRegisteredUsers));
    }

    setIsEditing(false);
    setEditUser(null);
  };

  const handleDelete = (id) => {
    if (window.confirm(t("Are you sure you want to delete this user?"))) {
      const isMockUser = mockDataTeam.some(u => u.id === id);

      if (isMockUser) {
        setMockRemovedIds(prev => [...prev, id]);
      } else {
        const updatedRegisteredUsers = registeredUsers.filter((_, index) => {
          const computedId = visibleMockUsers.length + index + 1;
          return computedId !== id;
        });

        const reindexedUsers = updatedRegisteredUsers.map((user, index) => ({
          ...user,
          id: visibleMockUsers.length + index + 1,
        }));

        setRegisteredUsers(reindexedUsers);
        Cookies.set("registeredUsers", JSON.stringify(reindexedUsers));

        // ✅ Logout if deleted user is the currently logged-in user
        const deletedUser = registeredUsers.find((_, index) => {
          const computedId = visibleMockUsers.length + index + 1;
          return computedId === id;
        });

        if (deletedUser?.email === user?.email) {
          logout();
          navigate("/login");
        }
      }

      setIsEditing(false);
      setEditUser(null);
    }
  };

  const baseColumns = [
    { field: "id", headerName: "ID" },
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
      field: "access",
      headerName: t("Access Level"),
      flex: 1,
      renderCell: ({ row: { access } }) => {
        return (
          <Box
            width="60%"
            m="0 auto"
            p="5px"
            display="flex"
            justifyContent="center"
            backgroundColor={
              access === "admin"
                ? colors.greenAccent[600]
                : colors.greenAccent[700]
            }
            borderRadius="4px"
          >
            {access === "admin" && <AdminPanelSettingsOutlinedIcon />}
            {access === "manager" && <SecurityOutlinedIcon />}
            {access === "user" && <LockOpenOutlinedIcon />}
            <Typography color={colors.grey[100]} sx={{ ml: "5px" }}>
              {access === "admin" && t("Admin")}
              {access === "manager" && t("Manager")}
              {access === "user" && t("User")}
            </Typography>
          </Box>
        );
      },
    },
  ];

  const actionColumn = {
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
  };

  const columns = user?.role === 'admin'
    ? [...baseColumns, actionColumn]
    : baseColumns;

  return (
    <Box m="20px">
      <Header title={t("Team")} subtitle={t("Managing the team Members")} />
      <Box
        m="40px 0 0 0"
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": { border: "none" },
          "& .MuiDataGrid-cell": { borderBottom: "none" },
          "& .name-column--cell": { color: colors.greenAccent[300] },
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
        }}
      >
        <DataGrid
          rows={filteredData.length > 0 ? filteredData : combinedData}
          columns={columns}
          getRowId={(row) => row.id}
          disableSelectionOnClick={user?.role !== 'admin'}
        />
      </Box>

      <Dialog open={isEditing} onClose={() => setIsEditing(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Edit User")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
          {["name", "age", "phone", "email"].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={t(field.charAt(0).toUpperCase() + field.slice(1))}
              fullWidth
              type={field === "age" ? "number" : "text"}
              value={editUser?.[field] || ""}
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
            justifyContent: user?.role === 'admin' ? "space-between" : "flex-end",
          }}
        >
          {user?.role === 'admin' && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleDelete(editUser?.id)}
            >
              {t("Delete")}
            </Button>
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

export default Team;
