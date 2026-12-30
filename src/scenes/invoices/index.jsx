import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { useTheme } from "@mui/material";
import { useLanguage } from "../../scenes/context/LanguageContext";
import { useSearch } from "../../scenes/context/SearchContext";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import AddIcon from "@mui/icons-material/Add";
import { useAuth } from "../../scenes/auth/AuthContext";

const Invoices = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { t } = useLanguage();
  const { searchValue = "" } = useSearch();
  const { user } = useAuth();

  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem("invoices");
    return saved ? JSON.parse(saved) : [];
  });

  const [selected, setSelected] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newInvoice, setNewInvoice] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [editInvoice, setEditInvoice] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [quantity, setQuantity] = useState("");

  const calculateStatus = (date, dueDate) => {
    const today = new Date();
    const purchaseDate = new Date(date);
    const due = new Date(dueDate);
    
    if (purchaseDate.toDateString() === today.toDateString() && 
        due.toDateString() === today.toDateString()) {
      return "Paid";
    }
    
    if (due < today) {
      return "Overdue";
    }
    
    return "Unpaid";
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const updatedInvoices = invoices.map(invoice => {
        const newStatus = calculateStatus(invoice.date, invoice.dueDate);
        if (invoice.status !== newStatus) {
          return { ...invoice, status: newStatus };
        }
        return invoice;
      });
      setInvoices(updatedInvoices);
      localStorage.setItem("invoices", JSON.stringify(updatedInvoices));
    }, 3600000);

    return () => clearInterval(interval);
  }, [invoices]);

  // Update stock when invoice is added
  const updateStock = (productName, quantity) => {
    const items = JSON.parse(localStorage.getItem("itemsData")) || [];
    const updatedItems = items.map(item => {
      if (item.name === productName) {
        const newStock = Math.max(0, item.stock - quantity);
        return { ...item, stock: newStock };
      }
      return item;
    });
    localStorage.setItem("itemsData", JSON.stringify(updatedItems));
    window.dispatchEvent(new Event('storage'));
  };

  const categories = useMemo(() => {
    const set = new Set(invoices.map((inv) => inv.category));
    return Array.from(set);
  }, [invoices]);

  const handleAddChange = (field, value) => {
    setNewInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditChange = (field, value) => {
    setEditInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSave = () => {
    const requiredFields = [
      "name",
      "phone",
      "email",
      "cost",
      "date",
      "dueDate",
      "product",
      "category",
    ];
    if (requiredFields.some((f) => !newInvoice[f])) {
      alert(t("Please fill all fields"));
      return;
    }

    const maxId = invoices.reduce((max, inv) => (inv.id > max ? inv.id : max), 0);
    const status = calculateStatus(newInvoice.date, newInvoice.dueDate);
    const invoiceToAdd = {
      id: maxId + 1,
      ...newInvoice,
      cost: parseFloat(newInvoice.cost),
      status: status
    };

    const updated = [...invoices, invoiceToAdd];
    setInvoices(updated);
    localStorage.setItem("invoices", JSON.stringify(updated));
    
    // Update stock
    updateStock(newInvoice.product, quantity);
    
    setNewInvoice({});
    setIsAdding(false);
    setQuantity(1);
  };

  const handleEditClick = (invoice) => {
    setEditInvoice(invoice);
    setIsEditing(true);
  };

  const handleEditSave = () => {
    const requiredFields = [
      "name",
      "phone",
      "email",
      "cost",
      "date",
      "dueDate",
      "product",
      "category",
    ];
    if (requiredFields.some((f) => !editInvoice[f])) {
      alert(t("Please fill all fields"));
      return;
    }

    const status = calculateStatus(editInvoice.date, editInvoice.dueDate);
    const updated = invoices.map((inv) =>
      inv.id === editInvoice.id ? { 
        ...editInvoice, 
        cost: parseFloat(editInvoice.cost),
        status: status
      } : inv
    );

    setInvoices(updated);
    localStorage.setItem("invoices", JSON.stringify(updated));
    setIsEditing(false);
    setEditInvoice(null);
  };

  const handleDelete = (id) => {
    if (window.confirm(t("Are you sure you want to delete this invoice?"))) {
      const updated = invoices.filter((inv) => inv.id !== id);
      setInvoices(updated);
      localStorage.setItem("invoices", JSON.stringify(updated));
      setIsEditing(false);
      setEditInvoice(null);
    }
  };

  const applyFilters = () => {
    setFilterOpen(false);
  };

  const filteredData = invoices.map(invoice => ({
    ...invoice,
    status: calculateStatus(invoice.date, invoice.dueDate)
  })).filter((invoice) => {
    const matchesSearch =
      searchValue.trim() === "" ||
      invoice.name?.toLowerCase().includes(searchValue.toLowerCase()) ||
      invoice.email?.toLowerCase().includes(searchValue.toLowerCase()) ||
      invoice.phone?.toLowerCase().includes(searchValue.toLowerCase()) ||
      invoice.date?.toLowerCase().includes(searchValue.toLowerCase()) ||
      String(invoice.cost).includes(searchValue);

    const matchesCategory = !categoryFilter || invoice.category === categoryFilter;
    const matchesMin = !priceRange.min || invoice.cost >= parseFloat(priceRange.min);
    const matchesMax = !priceRange.max || invoice.cost <= parseFloat(priceRange.max);

    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  const columns = [
    { field: "id", headerName: "ID", flex: 0.5 },
    { field: "name", headerName: t("Name"), flex: 1 },
    { field: "phone", headerName: t("Phone Number"), flex: 1 },
    { field: "email", headerName: t("Email"), flex: 1 },
    { field: "product", headerName: t("Product"), flex: 1 },
    { field: "category", headerName: t("Category"), flex: 1 },
    {
      field: "cost",
      headerName: t("Cost"),
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" height="100%">
          <Typography color={colors.greenAccent[500]}>
            ${params.row.cost.toFixed(2)}
          </Typography>
        </Box>
      ),
    },
    { field: "date", headerName: t("Date"), flex: 1 },
    { field: "dueDate", headerName: t("Due Date"), flex: 1 },
    { 
      field: "status", 
      headerName: t("Status"), 
      flex: 1,
      renderCell: (params) => {
        let color;
        switch(params.row.status) {
          case "Paid": color = colors.greenAccent[500]; break;
          case "Unpaid": color = colors.blueAccent[500]; break;
          case "Overdue": color = colors.redAccent[500]; break;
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
      headerName: t("Actions"),
      flex: 1,
      renderCell: (params) => (
        <Button
          color="secondary"
          variant="outlined"
          size="small"
          startIcon={<EditIcon />}
          onClick={() => handleEditClick(params.row)}
        >
          {t("Edit")}
        </Button>
      ),
    },
  ];

  const renderInvoiceFields = (invoiceData, handleChange) => (
    <>
      {["name", "phone", "email", "cost", "product", "category"].map((field) => (
        <TextField
          key={field}
          margin="dense"
          label={t(field.charAt(0).toUpperCase() + field.slice(1))}
          fullWidth
          type={field === "cost" ? "number" : "text"}
          value={invoiceData?.[field] || ""}
          onChange={(e) => handleChange(field, e.target.value)}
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
      <TextField
        margin="dense"
        label={t("Quantity")}
        fullWidth
        type="number"
        value={quantity}
        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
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
      {["date", "dueDate"].map((field) => (
        <LocalizationProvider dateAdapter={AdapterDateFns} key={field}>
          <DatePicker
            label={t(field.charAt(0).toUpperCase() + field.slice(1))}
            value={invoiceData?.[field] ? new Date(invoiceData[field]) : null}
            onChange={(newValue) => {
              const formatted = newValue?.toISOString().split("T")[0];
              handleChange(field, formatted);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                margin="dense"
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  ...params.InputProps,
                  sx: {
                    backgroundColor: colors.blueAccent[900],
                    borderRadius: 1,
                    color: "white",
                  },
                }}
                sx={{ mb: 1 }}
              />
            )}
          />
        </LocalizationProvider>
      ))}
    </>
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box m="20px">
        <Header title={t("Invoices")} subtitle={t("List of Invoice Balances")} />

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
              variant="contained"
              color="secondary"
              startIcon={<AddIcon />}
              onClick={() => setIsAdding(true)}
            >
              {t("Add Invoice")}
            </Button>
          </Box>
        </Box>

        <Box
          height="75vh"
          mt={2}
          sx={{
            "& .MuiDataGrid-root": { border: "none" },
            "& .MuiDataGrid-cell": { borderBottom: "none" },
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
          }}
        >
          <DataGrid
            rows={filteredData}
            columns={columns}
            checkboxSelection
            onRowSelectionModelChange={(ids) => setSelected(ids)}
          />
        </Box>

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
                setFilterOpen(false);
              }}
              variant="outlined"
              color="secondary"
            >
              {t("Clear Filters")}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={isAdding} onClose={() => setIsAdding(false)}>
          <DialogTitle sx={{ backgroundColor: colors.blueAccent[900], color: colors.greenAccent[500] }}>
            {t("Add New Invoice")}
          </DialogTitle>
          <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
            {renderInvoiceFields(newInvoice, handleAddChange)}
          </DialogContent>
          <DialogActions sx={{ backgroundColor: colors.blueAccent[900], padding: "12px 24px" }}>
            <Button onClick={() => setIsAdding(false)} variant="outlined" color="secondary">
              {t("Cancel")}
            </Button>
            <Button onClick={handleAddSave} variant="contained" color="secondary">
              {t("Add")}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog open={isEditing} onClose={() => setIsEditing(false)}>
          <DialogTitle sx={{ backgroundColor: colors.blueAccent[900], color: colors.greenAccent[500] }}>
            {t("Edit Invoice")}
          </DialogTitle>
          <DialogContent sx={{ backgroundColor: colors.blueAccent[900] }}>
            {renderInvoiceFields(editInvoice, handleEditChange)}
          </DialogContent>
          <DialogActions sx={{ backgroundColor: colors.blueAccent[900], padding: "12px 24px", display: "flex", justifyContent: "space-between" }}>
            {user?.role === 'admin' ? (
              <Button
                variant="outlined"
                color="error"
                onClick={() => handleDelete(editInvoice?.id)}
              >
                {t("Delete")}
              </Button>
              ) : (
                <Box>{/* Empty box to maintain spacing */}</Box>
              )}
            <Box>
              <Button onClick={() => setIsEditing(false)} variant="outlined" color="secondary" sx={{ mr: 1 }}>
                {t("Cancel")}
              </Button>
              <Button onClick={handleEditSave} variant="contained" color="secondary">
                {t("Save")}
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Invoices;