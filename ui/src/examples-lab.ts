import { mount } from "svelte";
import ExamplesLabApp from "$lib/examples/lab/ExamplesLabApp.svelte";
import "$lib/kit/tokens.css";
import "$lib/examples/lab/examples-lab.css";

mount(ExamplesLabApp, { target: document.getElementById("app")! });
