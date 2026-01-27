// Test file to verify the logic
const pathname = "/admin/users";

const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/users", label: "User Management" },
];

// Current (buggy) logic
const isLinkActive_OLD = (href: string) => {
    if (pathname === href) return true;
    if (pathname.startsWith(`${href}/`)) return true;
    return false;
};

// Fixed logic - only match exact or direct children
const isLinkActive_NEW = (href: string) => {
    // Exact match
    if (pathname === href) return true;
    
    // For parent routes, only match if this is a direct child
    // /admin should NOT match /admin/users
    // /admin/users should match /admin/users/edit
    if (pathname.startsWith(`${href}/`)) {
        // Make sure we're not matching a parent when a more specific route exists
        const remainingPath = pathname.slice(href.length + 1);
        // If there's another slash, it's a deeper nested route
        return true;
    }
    
    return false;
};

console.log("Testing pathname:", pathname);
console.log("\nOLD Logic (buggy):");
links.forEach(link => {
    console.log(`${link.href}: ${isLinkActive_OLD(link.href)}`);
});

console.log("\nNEW Logic (still has issue):");
links.forEach(link => {
    console.log(`${link.href}: ${isLinkActive_NEW(link.href)}`);
});

// BEST SOLUTION: Only highlight exact matches, no parent highlighting
const isLinkActive_BEST = (href: string) => {
    return pathname === href;
};

console.log("\nBEST Logic (exact match only):");
links.forEach(link => {
    console.log(`${link.href}: ${isLinkActive_BEST(link.href)}`);
});
