import frappe
import json
import os

print("Starting lead conversion script...")

input_path = "/workspace/scratch_convert.json"
output_path = "/workspace/scratch_result.json"

try:
    if not os.path.exists(input_path):
        raise ValueError(f"Input file not found at {input_path}")

    with open(input_path, "r") as f:
        data = json.load(f)

    lead_id = data.get("lead_id")
    email = data.get("email")
    full_name = data.get("full_name", "")
    course_id = data.get("course_id")
    mode = data.get("mode", "Online")
    location = data.get("location", "")
    password = data.get("password")

    if not email or not password:
        raise ValueError("Missing email or password in input parameters.")

    # Split name into first and last name
    names = full_name.split(" ", 1)
    first_name = names[0]
    last_name = names[1] if len(names) > 1 else ""

    # 1. Create or retrieve User in Frappe
    user_exists = frappe.db.exists("User", email)
    if not user_exists:
        user = frappe.get_doc({
            "doctype": "User",
            "email": email,
            "first_name": first_name,
            "last_name": last_name,
            "enabled": 1,
            "send_welcome_email": 0,
            "location": location,
            "mode": mode,
            "onboarding_complete": 0
        })
        user.insert(ignore_permissions=True)
        # Assign role
        for role in ["LMS Student"]:
            if frappe.db.exists("Role", role):
                user.add_roles(role)
        print(f"Created new User: {email}")
    else:
        user = frappe.get_doc("User", email)
        # Update custom fields if user exists
        user.location = location
        user.mode = mode
        user.save(ignore_permissions=True)
        print(f"User {email} already exists. Updated location and mode.")

    # 2. Update/set password
    from frappe.utils.password import update_password
    update_password(user=email, pwd=password, logout_all_sessions=False)
    print(f"Set password for user {email}")

    # 3. Create Course Enrollment if course_id is provided
    if course_id:
        # Check if enrollment already exists
        enrollment_exists = frappe.db.exists("LMS Enrollment", {"course": course_id, "member": email})
        if not enrollment_exists:
            enrollment = frappe.get_doc({
                "doctype": "LMS Enrollment",
                "course": course_id,
                "member": email
            })
            enrollment.insert(ignore_permissions=True)
            print(f"Enrolled student in course: {course_id}")
        else:
            print(f"Student is already enrolled in course: {course_id}")

    # 4. Update Lead status to Converted if lead_id is provided
    if lead_id:
        if frappe.db.exists("LMS Lead", lead_id):
            lead = frappe.get_doc("LMS Lead", lead_id)
            lead.status = "Converted"
            lead.save(ignore_permissions=True)
            print(f"Updated lead {lead_id} status to Converted")

    frappe.db.commit()

    result = {
        "success": True,
        "message": f"Successfully converted lead to student user {email}",
        "email": email,
        "password": password
    }

except Exception as e:
    print(f"Error during lead conversion: {e}")
    result = {
        "success": False,
        "error": str(e)
    }

with open(output_path, "w") as f:
    json.dump(result, f, indent=4)

print("Lead conversion script completed.")
