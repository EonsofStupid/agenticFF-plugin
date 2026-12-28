import { mount } from "svelte";
import BotAssignmentApp from "$lib/features/bot-assignment/BotAssignmentApp.svelte";
import "$lib/features/bot-assignment/bot-assignment.css";

mount(BotAssignmentApp, { target: document.getElementById("app")! });
