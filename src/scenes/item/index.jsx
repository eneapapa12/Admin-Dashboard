import { useState, useEffect } from "react";
import {
  Box,
  Button,
  useTheme,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { useLanguage } from "../../scenes/context/LanguageContext";
import AddIcon from "@mui/icons-material/Add";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import EditIcon from "@mui/icons-material/Edit";
import { useAuth } from "../../scenes/auth/AuthContext";

const mockItems = [
  {
    id: 1,
    name: "Laptop",
    category: "Electronics",
    price: 999,
    stock: 12,
  },
  {
    id: 2,
    name: "Gaming Chair",
    category: "Furniture",
    price: 120,
    stock: 5,
  },
  {
    id: 3,
    name: "Mechanical Keyboard",
    category: "Peripherals",
    price: 129.99,
    stock: 18,
  },
  {
    id: 4,
    name: "4K UHD Monitor",
    category: "Displays",
    price: 349.99,
    stock: 7,
  },
];

const calculateStatus = (stock) => {
  if (stock <= 0) return "Out of Stock";
  if (stock <= 10) return "Low Stock";
  return "In Stock";
};

const Items = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { t } = useLanguage();
  const { user } = useAuth();

  const [rows, setRows] = useState(() => {
    const savedItems = localStorage.getItem("itemsData");
    return savedItems ? JSON.parse(savedItems) : mockItems;
  });

  const [filter, setFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [filterOpen, setFilterOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    id: "",
    name: "",
    category: "",
    price: "",
    stock: "",
  });

  const [filteredRows, setFilteredRows] = useState(rows);

  // Add status to each item
  const rowsWithStatus = rows.map(item => ({
    ...item,
    status: calculateStatus(item.stock)
  }));

  const updateItems = (newItems) => {
    const itemsWithStatus = newItems.map(item => ({
      ...item,
      status: calculateStatus(item.stock)
    }));
    setRows(itemsWithStatus);
    setFilteredRows(itemsWithStatus);
    localStorage.setItem("itemsData", JSON.stringify(itemsWithStatus));
  };

  useEffect(() => {
  const handleStorageChange = () => {
    // Merr items nga localStorage
    const savedItems = localStorage.getItem("itemsData");
    if (savedItems) {
      const parsedItems = JSON.parse(savedItems);
      updateItems(parsedItems);  // Përdor updateItems që përditëson edhe statusin
    }

    // Trajto fshirjen e invoices për rikthimin e stokut
    const deletedInvoice = localStorage.getItem("deletedInvoice");
    if (deletedInvoice) {
      try {
        const { items: invoiceItems } = JSON.parse(deletedInvoice);
        if (Array.isArray(invoiceItems)) {
          setRows(prevRows => {
            const updatedRows = prevRows.map(item => {
              const invoiceItem = invoiceItems.find(i => i.id === item.id);
              if (invoiceItem) {
                const restoredStock = parseInt(item.stock, 10) + parseInt(invoiceItem.quantity, 10);
                return {
                  ...item,
                  stock: restoredStock,
                  status: calculateStatus(restoredStock),
                };
              }
              return item;
            });
            setFilteredRows(updatedRows);
            localStorage.setItem("itemsData", JSON.stringify(updatedRows));
            return updatedRows;
          });
        }
      } catch (e) {
        // Ignore error
      }
      localStorage.removeItem("deletedInvoice");
    }
  };

  window.addEventListener("storage", handleStorageChange);
  return () => window.removeEventListener("storage", handleStorageChange);
}, []);


  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setFilter(query);

    const filtered = rowsWithStatus.filter((item) => {
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.id.toString().includes(query) ||
        item.price.toString().includes(query)
      );
    });
    setFilteredRows(filtered);
  };

  const applyFilters = () => {
    const filtered = rowsWithStatus.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(filter) ||
        item.category.toLowerCase().includes(filter) ||
        item.id.toString().includes(filter) ||
        item.price.toString().includes(filter);

      const matchesCategory = categoryFilter
        ? item.category === categoryFilter
        : true;

      const matchesPrice =
        (!priceRange.min || item.price >= parseFloat(priceRange.min)) &&
        (!priceRange.max || item.price <= parseFloat(priceRange.max));

      return matchesSearch && matchesCategory && matchesPrice;
    });
    setFilteredRows(filtered);
    setFilterOpen(false);
  };

  const handleEditClick = (item) => {
    setEditItem(item);
    setOpen(true);
  };

  const handleEditChange = (field, value) => {
    setEditItem({ ...editItem, [field]: value });
  };

  const handleEditSave = () => {
    const updatedRows = rows.map((item) =>
      item.id === editItem.id ? { ...editItem, stock: parseInt(editItem.stock) } : item
    );
    updateItems(updatedRows);
    setOpen(false);
  };

  const handleDelete = (id) => {
    if (
      window.confirm(
        t("Are you sure you want to delete this item? This action cannot be undone.")
      )
    ) {
      const updated = rows.filter((c) => c.id !== id);
      updateItems(updated);
      setOpen(false);
      setEditItem(null);
    }
  };

  const handleAddChange = (field, value) => {
    setNewItem({ ...newItem, [field]: value });
  };

  const handleAddSave = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map((i) => i.id)) + 1 : 1;
    const newProduct = { 
      ...newItem, 
      id: newId, 
      price: parseFloat(newItem.price),
      stock: parseInt(newItem.stock)
    };
    updateItems([...rows, newProduct]);
    setIsAdding(false);
    setNewItem({
      id: "",
      name: "",
      category: "",
      price: "",
      stock: "",
    });
  };

  const categories = [...new Set(rows.map((item) => item.category))];

  const columns = [
    { field: "id", headerName: t("Product ID") },
    { field: "name", headerName: t("Product Name"), flex: 1 },
    { field: "category", headerName: t("Category"), flex: 1 },
    {
      field: "price",
      headerName: t("Price"),
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" height="100%">
          <Typography
            color={colors.greenAccent[500]}
            sx={{ display: "flex", alignItems: "center", height: "100%" }}
          >
            ${Number(params.row.price).toFixed(2)}
          </Typography>
        </Box>
      ),
    },
    { field: "stock", headerName: t("Stock"), flex: 1 },
    { 
      field: "status", 
      headerName: t("Status"), 
      flex: 1,
      renderCell: (params) => {
        let color;
        switch(params.row.status) {
          case "In Stock": color = colors.greenAccent[500]; break;
          case "Low Stock": color = colors.greenAccent[500]; break;
          case "Out of Stock": color = colors.redAccent[500]; break;
          default: color = colors.grey[100];
        }
        return (
          <Box display="flex" alignItems="center" height="100%">
            <Typography color={color} sx={{ display: "flex", alignItems: "center", height: "100%" }}>
              {t(params.row.status)}
            </Typography>
          </Box>
        );
      }
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" height="100%">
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
        </Box>
      ),
    },
  ];

  return (
    <Box m="20px">
      <Header title={t("Items")} subtitle={t("Manage your product inventory")} />

      <Box display="flex" justifyContent="space-between" mb={2}>
        <Box>
          <Button
            type="button"
            color="secondary"
            variant="outlined"
            startIcon={<FilterAltIcon />}
            sx={{ mr: 2 }}
            onClick={() => setFilterOpen(true)}
          >
            {t("Filter")}
          </Button>
          <Button
            type="button"
            color="secondary"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setIsAdding(true)}
          >
            {t("Add Item")}
          </Button>
        </Box>
      </Box>

      <Box
        height="75vh"
        sx={{
          "& .MuiDataGrid-root": { border: "none" },
          "& .MuiDataGrid-cell": { borderBottom: "none" },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: colors.blueAccent[900],
            borderBottom: "none",
          },
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: colors.primary[400],
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: colors.blueAccent[900],
          },
        }}
      >
        <DataGrid rows={filteredRows} columns={columns} />
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Edit Item")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
          {["name", "category", "price", "stock"].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              fullWidth
              type={field === "price" || field === "stock" ? "number" : "text"}
              value={editItem?.[field] || ""}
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
          {user?.role === 'admin' ? (
            <Button
              variant="outlined"
              color="error"
              onClick={() => {
                handleDelete(editItem.id);
              }}
            >
              {t("Delete")}
            </Button>
          ) : (
            <Box />
          )}

          <Box>
            <Button
              onClick={() => setOpen(false)}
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

      <Dialog open={isAdding} onClose={() => setIsAdding(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Add New Item")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
          {["name", "category", "price", "stock"].map((field) => (
            <TextField
              key={field}
              margin="dense"
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              fullWidth
              type={field === "price" || field === "stock" ? "number" : "text"}
              value={newItem[field] || ""}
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

      <Dialog open={filterOpen} onClose={() => setFilterOpen(false)}>
        <DialogTitle
          sx={{
            backgroundColor: colors.blueAccent[900],
            color: colors.greenAccent[500],
          }}
        >
          {t("Filter Items")}
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: colors.blueAccent[900], minWidth: 300 }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel sx={{ color: "white" }}>{t("Category")}</InputLabel>
            <Select
              value={categoryFilter}
              label="Category"
              onChange={(e) => setCategoryFilter(e.target.value)}
              sx={{
                backgroundColor: colors.blueAccent[900],
                color: "white",
                ".MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.greenAccent[500],
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.greenAccent[500],
                },
                "& .MuiSvgIcon-root": {
                  color: "white",
                },
              }}
            >
              <MenuItem value="">
                <em>{t("All")}</em>
              </MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            margin="dense"
            label={t("Min Price")}
            type="number"
            fullWidth
            value={priceRange.min}
            onChange={(e) =>
              setPriceRange({ ...priceRange, min: e.target.value })
            }
            InputLabelProps={{ shrink: true, style: { color: "white" } }}
            InputProps={{
              sx: {
                backgroundColor: colors.blueAccent[900],
                borderRadius: 1,
                color: "white",
              },
            }}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label={t("Max Price")}
            type="number"
            fullWidth
            value={priceRange.max}
            onChange={(e) =>
              setPriceRange({ ...priceRange, max: e.target.value })
            }
            InputLabelProps={{ shrink: true, style: { color: "white" } }}
            InputProps={{
              sx: {
                backgroundColor: colors.blueAccent[900],
                borderRadius: 1,
                color: "white",
              },
            }}
          />
        </DialogContent>
        <DialogActions
          sx={{ backgroundColor: colors.blueAccent[900], padding: "12px 24px" }}
        >
          <Button
            onClick={applyFilters}
            variant="contained"
            color="secondary"
          >
            {t("OK")}
          </Button>
          <Button
            onClick={() => {
              setCategoryFilter("");
              setPriceRange({ min: "", max: "" });
              setFilteredRows(rows);
              setFilterOpen(false);
            }}
            variant="outlined"
            color="secondary"
          >
            {t("Clear Filters")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Items;