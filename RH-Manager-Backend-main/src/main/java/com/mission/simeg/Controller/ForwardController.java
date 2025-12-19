package com.mission.simeg.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Forward any non‑API request to the Angular index.html so that client‑side
 * routing works
 * after a page refresh or when the user directly navigates to a route such as
 * /Dashboard/Project/14.
 */
@Controller
public class ForwardController {

    // Explicitly forward only frontend routes
    @RequestMapping(value = {
            "/login",
            "/signup",
            "/forget-password",
            "/access-denied",
            "/message",
            "/Dashboard/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
