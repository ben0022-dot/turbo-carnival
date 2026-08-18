import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Fetch all active vehicles
    const vehiclesResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/vehicles?select=*&is_active=eq.true`,
      {
        headers: {
          "apikey": SUPABASE_SERVICE_ROLE_KEY,
          "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!vehiclesResponse.ok) {
      throw new Error("Failed to fetch vehicles");
    }

    const vehicles = await vehiclesResponse.json();

    // Update each vehicle with random movement
    const updates = vehicles.map(async (vehicle: any) => {
      // Random small movement (simulating GPS drift and movement)
      const latChange = (Math.random() - 0.5) * 0.002;
      const lngChange = (Math.random() - 0.5) * 0.002;

      // Random speed between 0 and 60 km/h
      const speed = Math.round(20 + Math.random() * 40);

      // Random heading change
      const headingChange = (Math.random() - 0.5) * 30;
      const newHeading = (vehicle.heading + headingChange + 360) % 360;

      // Random occupancy change (some passengers on/off)
      const occupancyChange = Math.round((Math.random() - 0.5) * 4);
      const newOccupancy = Math.max(
        0,
        Math.min(vehicle.capacity, vehicle.current_occupancy + occupancyChange)
      );

      const updateData = {
        latitude: vehicle.latitude + latChange,
        longitude: vehicle.longitude + lngChange,
        speed,
        heading: newHeading,
        current_occupancy: newOccupancy,
        last_updated: new Date().toISOString(),
      };

      return fetch(
        `${SUPABASE_URL}/rest/v1/vehicles?id=eq.${vehicle.id}`,
        {
          method: "PATCH",
          headers: {
            "apikey": SUPABASE_SERVICE_ROLE_KEY,
            "Authorization": `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal",
          },
          body: JSON.stringify(updateData),
        }
      );
    });

    await Promise.all(updates);

    return new Response(
      JSON.stringify({
        success: true,
        updated: updates.length,
        message: "Vehicle positions simulated",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
