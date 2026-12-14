import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

const titles = {
  error: "Something went wrong",
  info: "A quick update",
  success: "All set",
  warning: "Please check this",
};

const FeedbackDialog = ({ open, message, severity = "info", onClose }) => (
  <Dialog
    open={open}
    onClose={onClose}
    fullWidth
    maxWidth="xs"
    aria-labelledby="feedback-dialog-title"
    aria-describedby="feedback-dialog-message"
    slotProps={{
      paper: {
        sx: {
          border: "1px solid #e4eee6",
          borderRadius: "1.1rem",
          boxShadow: "0 1.5rem 4rem rgba(25, 40, 29, 0.2)",
        },
      },
      backdrop: {
        sx: {
          backgroundColor: "rgba(18, 28, 21, 0.42)",
          backdropFilter: "blur(3px)",
        },
      },
    }}
  >
    <DialogTitle
      id="feedback-dialog-title"
      sx={{
        color: "#191919",
        fontFamily: "Poppins, sans-serif",
        fontSize: "1.1rem",
        fontWeight: 700,
        pb: 1,
        pt: 2.5,
        px: 2.5,
      }}
    >
      {titles[severity] || titles.info}
    </DialogTitle>
    <DialogContent sx={{ px: 2.5 }}>
      <Alert
        id="feedback-dialog-message"
        severity={severity}
        variant="outlined"
        sx={{
          alignItems: "center",
          borderRadius: "0.75rem",
          fontFamily: "Poppins, sans-serif",
          fontSize: "0.9rem",
          lineHeight: 1.55,
          "& .MuiAlert-message": { minWidth: 0 },
        }}
      >
        {message}
      </Alert>
    </DialogContent>
    <DialogActions sx={{ px: 2.5, pb: 2.25, pt: 1.5 }}>
      <Button
        autoFocus
        onClick={onClose}
        variant="contained"
        sx={{
          backgroundColor: "var(--color-accent)",
          borderRadius: "0.65rem",
          boxShadow: "none",
          fontFamily: "Poppins, sans-serif",
          fontWeight: 600,
          px: 2.25,
          textTransform: "none",
          "&:hover": {
            backgroundColor: "var(--color-accent-hover)",
            boxShadow: "none",
            color: "var(--text-primary)",
          },
        }}
      >
        Got it
      </Button>
    </DialogActions>
  </Dialog>
);

export default FeedbackDialog;
