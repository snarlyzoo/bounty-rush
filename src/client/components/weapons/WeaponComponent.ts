import { Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import Object from "@rbxts/object-utils";
import { Viewmodel } from "client/classes/weapons";
import CharacterController from "client/controllers/CharacterController";
import DisposableComponent from "shared/components/DisposableComponent";
import { WeaponAnimations, WeaponAttributes, WeaponInstance } from "shared/types/weapons";
import WeaponCharacterComponent from "./WeaponCharacterComponent";

@Component()
abstract class WeaponComponent<A extends WeaponAttributes = WeaponAttributes, I extends WeaponInstance = WeaponInstance>
	extends DisposableComponent<A, I>
	implements OnStart
{
	constructor(protected characterController: CharacterController) {
		super();
	}

	protected equipped = false;

	protected weaponCharacter: WeaponCharacterComponent | undefined;
	protected viewmodel: Viewmodel | undefined;

	protected characterAnimTracks: Record<keyof WeaponAnimations, AnimationTrack> | undefined;
	protected viewmodelAnimTracks: Record<keyof WeaponAnimations, AnimationTrack> | undefined;

	async onStart(): Promise<void> {
		await this.fetchDependencies();

		try {
			this.loadAnimations();
		} catch (err) {
			warn(`Failed to load animations for ${this.instance.Name}: ${err}`);
		}
	}

	equip(): void {
		if (this.equipped) return;

		this.equipped = true;

		if (this.characterAnimTracks !== undefined && this.viewmodelAnimTracks !== undefined) {
			this.characterAnimTracks.Idle.Play();
			this.viewmodelAnimTracks.Idle.Play();

			this.characterAnimTracks.Equip.Play(0);
			this.viewmodelAnimTracks.Equip.Play(0);
		} else {
			warn(`Animations not loaded for ${this.instance.Name}`);
		}
	}

	unequip(): void {
		if (!this.equipped) return;

		this.equipped = false;

		if (this.characterAnimTracks) Object.values(this.characterAnimTracks).forEach((track) => track.Stop());
		if (this.viewmodelAnimTracks) Object.values(this.viewmodelAnimTracks).forEach((track) => track.Stop());
	}

	abstract activate(toggle: boolean): void;

	protected async fetchDependencies(): Promise<void> {
		try {
			const [weaponCharacter] = this.characterController.WeaponCharacterAdded.Wait();
			if (!weaponCharacter) throw "WeaponCharacterComponent not found";
			this.weaponCharacter = weaponCharacter;

			this.viewmodel = await weaponCharacter.waitForViewmodel();
		} catch (err) {
			warn(`Failed to fetch dependencies: ${err}`);
		}
	}

	protected loadAnimations(): void {
		const characterAnimator = this.weaponCharacter?.instance.Humanoid.Animator;
		if (!characterAnimator) throw "Character Animator not found";
		this.characterAnimTracks = {
			Idle: characterAnimator.LoadAnimation(this.instance.Animations.Character.Idle),
			Equip: characterAnimator.LoadAnimation(this.instance.Animations.Character.Equip),
		};

		const viewmodelAnimator = this.viewmodel?.instance.Humanoid.Animator;
		if (!viewmodelAnimator) throw "Viewmodel Animator not found";
		this.viewmodelAnimTracks = {
			Idle: viewmodelAnimator.LoadAnimation(this.instance.Animations.Viewmodel.Idle),
			Equip: viewmodelAnimator.LoadAnimation(this.instance.Animations.Viewmodel.Equip),
		};
	}
}

export default WeaponComponent;
