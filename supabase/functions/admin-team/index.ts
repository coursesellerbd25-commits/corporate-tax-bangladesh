import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabaseAdmin = createClient(
  supabaseUrl,
  serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return response(
      { error: "Method not allowed." },
      405,
    );
  }

  try {
    // -----------------------------------------
    // 1. VERIFY ENVIRONMENT CONFIGURATION
    // -----------------------------------------

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error(
        "Supabase environment configuration is missing.",
      );
    }

    // -----------------------------------------
    // 2. VERIFY AUTHENTICATION
    // -----------------------------------------

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return response(
        { error: "Authentication required." },
        401,
      );
    }

    const token = authorization.replace("Bearer ", "");

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      return response(
        { error: "Invalid or expired authentication session." },
        401,
      );
    }

    // -----------------------------------------
    // 3. VERIFY CALLER'S ADMIN ROLE
    // -----------------------------------------

    const { data: callerRoles, error: roleError } =
      await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

    if (roleError) {
      console.error(
        "Admin role verification failed:",
        roleError,
      );

      return response(
        { error: "Could not verify administrator permissions." },
        500,
      );
    }

    const callerIsAdmin = (callerRoles ?? []).some(
      (item) =>
        item.role === "admin" ||
        item.role === "main_admin",
    );

    const callerIsMainAdmin = (callerRoles ?? []).some(
      (item) => item.role === "main_admin",
    );

    if (!callerIsAdmin) {
      return response(
        {
          error: "You are not authorized to manage administrators.",
        },
        403,
      );
    }

    // -----------------------------------------
    // 4. READ REQUEST
    // -----------------------------------------

    const body = await req.json();
    const { action } = body;

    // =========================================
    // ACTION: LIST ADMINISTRATORS
    // =========================================

    if (action === "list") {
      const members = [];
      let page = 1;
      const perPage = 1000;

      // Retrieve all Auth users
      while (true) {
        const {
          data: { users },
          error: usersError,
        } = await supabaseAdmin.auth.admin.listUsers({
          page,
          perPage,
        });

        if (usersError) {
          throw usersError;
        }

        members.push(...users);

        if (users.length < perPage) {
          break;
        }

        page++;
      }

      // Retrieve administrator role assignments
      const { data: roles, error: rolesError } =
        await supabaseAdmin
          .from("user_roles")
          .select("user_id, role");

      if (rolesError) {
        throw rolesError;
      }

      const roleMap = new Map(
        (roles ?? []).map((item) => [
          item.user_id,
          item.role,
        ]),
      );

      // Return only administrator accounts
      const administrators = members
        .filter((member) => {
          const role = roleMap.get(member.id);

          return (
            role === "admin" ||
            role === "main_admin"
          );
        })
        .map((member) => ({
          id: member.id,
          email: member.email ?? "",
          role: roleMap.get(member.id),
          created_at: member.created_at,
          last_sign_in_at: member.last_sign_in_at,
          avatar_url: member.user_metadata?.avatar_url ?? null,
        }));

      return response({
        members: administrators,
      });
    }

    // =========================================
    // ACTION: CREATE ADMINISTRATOR
    // =========================================

    
if (action === "create") {
  // Only Main Admin can create administrator accounts
  if (!callerIsMainAdmin) {
    return response(
      {
        error: "Only a Main Admin can create administrator accounts.",
      },
      403,
    );
  }

  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";

  const password =
    typeof body.password === "string"
      ? body.password
      : "";

  const role =
    body.role === "main_admin"
      ? "main_admin"
      : body.role === "admin"
        ? "admin"
        : null;

  // Validate email
  if (
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return response(
      { error: "Please provide a valid email address." },
      400,
    );
  }

  // Validate password
  if (password.length < 8) {
    return response(
      {
        error: "Password must contain at least 8 characters.",
      },
      400,
    );
  }

  // Validate role
  if (!role) {
    return response(
      {
        error: "Please select a valid administrator role.",
      },
      400,
    );
  }

  // Create Supabase Auth account
  const {
    data: { user: newUser },
    error: createError,
  } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError || !newUser) {
    return response(
      {
        error:
          createError?.message ??
          "Could not create administrator account.",
      },
      400,
    );
  }

  // Assign selected administrator role
  const { error: insertRoleError } =
    await supabaseAdmin
      .from("user_roles")
      .insert({
        user_id: newUser.id,
        role,
      });

  // Roll back Auth account if role assignment fails
  if (insertRoleError) {
    console.error(
      "Administrator role assignment failed:",
      insertRoleError,
    );

    await supabaseAdmin.auth.admin.deleteUser(newUser.id);

    return response(
      {
        error:
          "The account was created, but role assignment failed. The account creation was rolled back.",
      },
      500,
    );
  }

  return response(
    {
      message: "Administrator created successfully.",
      member: {
        id: newUser.id,
        email: newUser.email ?? "",
        role,
        created_at: newUser.created_at,
        last_sign_in_at: newUser.last_sign_in_at,
        avatar_url: newUser.user_metadata?.avatar_url ?? null,
      },
    },
    201,
  );
}

    // =========================================
    // ACTION: DELETE ADMINISTRATOR
    // =========================================

    
if (action === "delete") {
  // Only Main Admin can remove administrator access
  if (!callerIsMainAdmin) {
    return response(
      {
        error:
          "Only a Main Admin can remove administrator access.",
      },
      403,
    );
  }

  const targetUserId =
    typeof body.userId === "string"
      ? body.userId.trim()
      : "";

  if (!targetUserId) {
    return response(
      { error: "Administrator user ID is required." },
      400,
    );
  }

  // Prevent removing your own access
  if (targetUserId === user.id) {
    return response(
      {
        error: "You cannot remove your own administrator access.",
      },
      400,
    );
  }

  // Verify target administrator roles
  const { data: targetRoles, error: targetRoleError } =
    await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", targetUserId);

  if (targetRoleError) {
    console.error("Target role lookup failed:", targetRoleError);

    return response(
      { error: "Could not verify the target administrator." },
      500,
    );
  }

  const targetIsAdmin = (targetRoles ?? []).some(
    (item) =>
      item.role === "admin" ||
      item.role === "main_admin",
  );

  if (!targetIsAdmin) {
    return response(
      {
        error: "The selected user is not an administrator.",
      },
      404,
    );
  }

  // Remove administrative roles only.
  // Keep the Supabase Auth account and all other data.
  const { data: removedRoles, error: removeRoleError } =
    await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", targetUserId)
      .in("role", ["admin", "main_admin"])
      .select("role");

  if (removeRoleError) {
    console.error(
      "Administrator access removal failed:",
      removeRoleError,
    );

    return response(
      {
        error: "Could not remove administrator access.",
      },
      500,
    );
  }

  if (!removedRoles || removedRoles.length === 0) {
    return response(
      {
        error: "No administrator roles were found to remove.",
      },
      404,
    );
  }

  return response({
    message: "Administrator access removed successfully.",
    removedUserId: targetUserId,
  });
}

    // =========================================
    // UNKNOWN ACTION
    // =========================================

    return response(
      { error: "Unsupported action." },
      400,
    );
  } catch (error) {
    console.error(
      "Admin team function error:",
      error,
    );

    return response(
      {
        error:
          error instanceof Error
            ? error.message
            : "An unexpected server error occurred.",
      },
      500,
    );
  }
});