
import { Router } from "express";
import { pool } from "../config/database.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/reset-test-data", requireRole("Admin"), async (req, res) => {
  const confirmation = req.body?.confirmation;

  if (confirmation !== "RESET TEST DATA") {
    res.status(400).json({
      status: "error",
      message: "Invalid confirmation phrase",
    });
    return;
  }

  const admin = req.session.user;

  if (!admin) {
    res.status(401).json({
      status: "error",
      message: "Authentication required",
    });
    return;
  }

   const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    // Serialize reset operations and prevent concurrent data changes.
    await client.query(
      "LOCK TABLE materials, lots, movements, audit_trail IN ACCESS EXCLUSIVE MODE"
    );

    await client.query(`
      TRUNCATE TABLE
        movements,
        lots,
        materials,
        audit_trail
      RESTART IDENTITY
    `);

    await client.query(
      `INSERT INTO audit_trail (
        event_datetime,
        user_id,
        username,
        action,
        entity_type,
        details
      )
      VALUES (
        CURRENT_DATE,
        $1,
        $2,
        'RESET_TEST_DATA',
        'SYSTEM',
        'Test data reset by administrator. Materials, lots, movements and previous audit entries were cleared.'
      )`,
      [Number(admin.id), admin.username]
    );

        await client.query("COMMIT");
    transactionStarted = false;

    res.status(200).json({
      status: "ok",
      message: "Test data reset successfully",
    });
  } catch (error) {
        if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Reset test data error:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to reset test data. All changes were rolled back.",
    });
  } finally {
    client.release();
  }
});

export default router;
