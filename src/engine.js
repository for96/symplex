// Adapt the pure ESM package to the existing JSX components.
import { Simplex, Duality, Geom, CNF } from "symplex-core";

Object.assign(window, { Simplex, Duality, Geom, CNF });
