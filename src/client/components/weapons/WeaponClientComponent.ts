import { Component } from "@flamework/components";
import { OnStart } from "@flamework/core";
import Object from "@rbxts/object-utils";
import { Players } from "@rbxts/services";
import Viewmodel from "client/classes/Viewmodel";
import { WeaponCharacterComponent } from "client/components/characters";
import CharacterController from "client/controllers/CharacterController";
import DisposableComponent from "shared/components/DisposableComponent";
import { WeaponAnimations, WeaponAttributes, WeaponInstance } from "shared/types/weapons";

type WeaponAnimationTracks = Partial<Record<keyof WeaponAnimations, AnimationTrack>>;

@Component({ predicate: (instance) => instance.Parent === Players.LocalPlayer.FindFirstChildOfClass("Backpack") })
abstract class WeaponClientComponent<
		A extends WeaponAttributes = WeaponAttributes,
		I extends WeaponInstance = WeaponInstance,
	>
	extends DisposableComponent<A, I>
	implements OnStart
{
	constructor(protected readonly characterController: CharacterController) {
		super();
	}

	protected equipped = false;

	protected weaponCharacter: WeaponCharacterComponent | undefined;
	protected viewmodel: Viewmodel | undefined;

	protected characterAnimationTracks: WeaponAnimationTracks = {};
	protected viewmodelAnimationTracks: WeaponAnimationTracks = {};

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

		this.characterAnimationTracks.Idle?.Play();
		this.viewmodelAnimationTracks.Idle?.Play();

		this.characterAnimationTracks.Equip?.Play(0);
		this.viewmodelAnimationTracks.Equip?.Play(0);
	}

	unequip(): void {
		if (!this.equipped) return;

		this.equipped = false;

		Object.values(this.characterAnimationTracks).forEach((track) => track.Stop());
		Object.values(this.viewmodelAnimationTracks).forEach((track) => track.Stop());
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

	private loadAnimations(): void {
		const characterAnimator = this.weaponCharacter?.instance.Humanoid.Animator;
		if (!characterAnimator) throw "Character Animator not found";
		this.characterAnimationTracks = this.loadAnimationTracks(characterAnimator, this.instance.Animations.Character);

		const viewmodelAnimator = this.viewmodel?.instance.Humanoid.Animator;
		if (!viewmodelAnimator) throw "Viewmodel Animator not found";
		this.viewmodelAnimationTracks = this.loadAnimationTracks(viewmodelAnimator, this.instance.Animations.Viewmodel);
	}

	private loadAnimationTracks(animator: Animator, folder: Folder): WeaponAnimationTracks {
		const animationTracks: WeaponAnimationTracks = {};
		for (const animation of folder.GetChildren() as Animation[]) {
			animationTracks[animation.Name as keyof WeaponAnimations] = animator.LoadAnimation(animation);
		}
		return animationTracks;
	}
}

export default WeaponClientComponent;
