import { Component } from "@flamework/components";
import { HitscanFirearmAttributes, HitscanFirearmInstance } from "shared/types/weapons";
import FirearmComponent from "./FirearmComponent";

@Component()
class HitscanFirearmComponent<A extends HitscanFirearmAttributes = HitscanFirearmAttributes> extends FirearmComponent<
	A,
	HitscanFirearmInstance
> {}

export default HitscanFirearmComponent;
