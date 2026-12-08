const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    console.log(
      `[REMINDER] start ${new Date().toISOString()} | ${data.appointmentNo}`
    );

    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | ${data.appointmentNo}`
    );
  } catch (error) {
    console.error("[REMINDER] Error:", error.message);
  }
});