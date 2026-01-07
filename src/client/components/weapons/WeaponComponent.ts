import { Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import Viewmodel from "client/classes/weapons/Viewmodel";
import CharacterController from "client/controllers/CharacterController";
import DisposableComponent from "shared/components/DisposableComponent";
import { WeaponAnimations, WeaponAttributes, WeaponInstance } from "shared/types/weapons";
import WeaponCharacterComponent from "./WeaponCharacterComponent";
import Object from "@rbxts/object-utils";

@Component()
class WeaponComponent<A extends WeaponAttributes = WeaponAttributes, I extends WeaponInstance = WeaponInstance>
	extends DisposableComponent<A, I>
	implements OnStart
{
	constructor(private characterController: CharacterController) {
		super();
	}

	private equipped = false;

	private weaponCharacter: WeaponCharacterComponent | undefined;
	private viewmodel: Viewmodel | undefined;

	private characterAnimTracks: Record<keyof WeaponAnimations, AnimationTrack> | undefined;
	private viewmodelAnimTracks: Record<keyof WeaponAnimations, AnimationTrack> | undefined;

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

		if (!this.characterAnimTracks || !this.viewmodelAnimTracks) throw "Animation tracks not loaded";

		this.characterAnimTracks.Idle.Play();
		this.viewmodelAnimTracks.Idle.Play();
	}

	unequip(): void {
		if (!this.equipped) return;

		this.equipped = false;

		if (this.characterAnimTracks) Object.values(this.characterAnimTracks).forEach((track) => track.Stop());
		if (this.viewmodelAnimTracks) Object.values(this.viewmodelAnimTracks).forEach((track) => track.Stop());
	}

	private async fetchDependencies(): Promise<void> {
		try {
			const [weaponCharacter] = this.characterController.WeaponCharacterAdded.Wait();
			if (!weaponCharacter) throw "WeaponCharacterComponent not found";
			this.weaponCharacter = weaponCharacter;

			this.viewmodel = await weaponCharacter.waitForViewmodel();
		} catch (err) {
			warn(`Failed to fetch dependencies: ${err}`);
		}
	}

	private loadAnimations(): void {
		const characterAnimator = this.weaponCharacter?.instance.Humanoid.Animator;
		if (!characterAnimator) throw "Character Animator not found";
		this.characterAnimTracks = {
			Idle: characterAnimator.LoadAnimation(this.instance.Animations.Character.Idle),
		};

		const viewmodelAnimator = this.viewmodel?.instance.Humanoid.Animator;
		if (!viewmodelAnimator) throw "Viewmodel Animator not found";
		this.viewmodelAnimTracks = {
			Idle: viewmodelAnimator.LoadAnimation(this.instance.Animations.Viewmodel.Idle),
		};
	}
}

export default WeaponComponent;
